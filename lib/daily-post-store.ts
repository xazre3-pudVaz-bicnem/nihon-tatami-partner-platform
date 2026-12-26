import { randomUUID } from "node:crypto";
import { parsePostFile, readLocalPosts, type BlogPost } from "./blog";
import {
  POSTS_PREFIX,
  RUNS_PREFIX,
  TOPICS_AUTO_PATH,
  TOPICS_LOCK_PATH,
  jstTime,
  lockPath,
  mapLimit,
  parseRunPath,
  postPath,
  runPath,
  slugFromPath,
  vercelBlobOps,
  type BlobOps,
} from "./blog-blob";
import { CATEGORIES, todayStr, type AddTopicsResult, type AutoTopic, type ExistingPost, type FailedTopic, type LockResult, type PostStore } from "./daily-post";
import type { TopicsRunResult } from "./daily-post-topics";

/**
 * 毎日の記事の保存先（lib/daily-post.ts の runDailyPost が使う）：Vercel Blob（置き方は lib/blog-blob.ts）。
 * Claude が考えたテーマ（lib/daily-post-topics.ts）の一覧と、記事が検査に落ちたテーマ（実行の記録）も、ここで読み書きする。
 * GitHub の方式（content/blog に書いて push する。予備）の保存先は scripts/daily-post-file-store.ts。
 *
 * このファイルは関数（app/api/cron/daily-post）に入るので、フォルダを引数で受けて読む処理を書かない（Turbopack が
 * プロジェクト全体を関数に同梱する。public/ だけで 480MB ある）。content/blog は lib/blog.ts の readLocalPosts（定数のフォルダ）で読む。
 */

const JSON_TYPE = "application/json";

/** content/blog の記事のうち、使う項目 */
export type LocalPost = Pick<BlogPost, "slug" | "title" | "category" | "date">;

/** 読み直した一覧に、足す案を重ならないものだけ足す（今ある項目は消さない） */
export function mergeTopics(current: AutoTopic[], topics: AutoTopic[], conflict: (t: AutoTopic, current: AutoTopic[]) => string | null) {
  const added: AutoTopic[] = [];
  const dropped: AddTopicsResult["dropped"] = [];
  for (const t of topics) {
    const why = conflict(t, [...current, ...added]);
    if (why) dropped.push({ topic: t, reason: why });
    else added.push(t);
  }
  return { added, dropped };
}

/** 一覧の項目に印を重ねる（slug が同じ項目に fields を足す。形の崩れた項目・知らない項目はそのまま） */
export function applyTopicUpdates<T>(topics: T[], updates: { slug: string; fields: Partial<AutoTopic> }[]): T[] {
  const bySlug = new Map(updates.map((u) => [u.slug, u.fields]));
  return topics.map((t) => {
    const fields = isUsableAutoTopic(t) ? bySlug.get(t.slug) : undefined;
    return fields ? ({ ...t, ...fields } as T) : t;
  });
}

/** 一覧の項目のうち、記事を書くのに使えるもの（形の崩れた項目は選ばない。ただし一覧からは消さない） */
const isUsableAutoTopic = (t: unknown): t is AutoTopic => {
  const x = (t ?? {}) as Partial<AutoTopic>;
  return (
    x.source === "auto" &&
    typeof x.title === "string" &&
    x.title.length > 0 &&
    typeof x.slug === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x.slug) &&
    typeof x.category === "string" &&
    CATEGORIES.includes(x.category) &&
    Array.isArray(x.tags) &&
    x.tags.every((s) => typeof s === "string") &&
    typeof x.createdAt === "string"
  );
};

/** blog/state/topics-auto.json を読む。形が違えば例外（その一覧は書き換えない） */
export function parseTopicsFile(raw: string): { topics: unknown[]; usable: AutoTopic[] } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`${TOPICS_AUTO_PATH} を JSON として読めません（書き換えません）`);
  }
  const file = data as { version?: unknown; topics?: unknown };
  if (!file || file.version !== 1 || !Array.isArray(file.topics)) {
    throw new Error(`${TOPICS_AUTO_PATH} の形が違います（{ version: 1, topics: [...] } ではない。書き換えません）`);
  }
  return { topics: file.topics, usable: file.topics.filter(isUsableAutoTopic) };
}

/** 鍵がこれより古ければ、止まった実行の残りとみなす（関数の上限 maxDuration 800 秒より長く） */
export const LOCK_STALE_MS = 15 * 60 * 1000;

/** テーマの一覧の鍵が取れないとき、待ってから取り直す回数と間隔（一覧の書き換えは数秒で終わる） */
const TOPICS_LOCK_TRIES = 5;
const TOPICS_LOCK_WAIT_MS = 2_000;

/**
 * Vercel Blob に書く（本番。Vercel Cron → app/api/cron/daily-post/route.ts → runDailyPost → ここ）。
 * 二重投稿の防止（Vercel Cron は「同じ回を2回呼ぶことがある」「失敗しても再試行しない」と公式の説明にある）：
 *   1. その日（日本時間）の記事が Blob か content/blog にあれば、何もしない
 *   2. その日の鍵（blog/locks/<日付>.json）を「無いときだけ作る」。あれば、15分以内は実行中として何もしない。
 *      15分より古い鍵（関数の上限で止まった実行の残り）は、ETag が同じときだけ書き換えて引き継ぐ（2つが同時に引き継がない）
 *   3. 鍵を取ったあとと、保存の直前に、もう一度その日の記事を探す。記事は「無いときだけ作る」（上書きしない）
 * 終わったら（公開・失敗のどちらでも）鍵を消す → 予備の回がすぐやり直せる。
 * Claude が考えたテーマの一覧（blog/state/topics-auto.json）は、一覧の鍵（blog/locks/topics.json。同じ仕組み）を持つあいだだけ書く。
 */
export class BlobStore implements PostStore {
  kind = "blob" as const;
  private readonly runId = randomUUID();
  /** ops・localPosts は試験用（既定は本物の Vercel Blob と content/blog） */
  constructor(
    private readonly ops: BlobOps = vercelBlobOps(),
    private readonly localPosts: () => LocalPost[] = readLocalPosts,
  ) {}

  /** その日の記事（Blob → content/blog の順に探す）。公開の確認と二重投稿の防止に使う */
  async todaysPost(today: string): Promise<{ slug: string; title: string; source: "blob" | "local" } | null> {
    const entries = (await this.ops.list(`${POSTS_PREFIX}${today}/`)).filter((e) => e.pathname.endsWith(".md"));
    for (const e of entries) {
      const raw = await this.ops.read(e.pathname);
      let title = "";
      let slug = slugFromPath(e.pathname);
      try {
        if (raw) ({ title, slug } = parsePostFile(raw, slug));
      } catch {
        // 読めない記事でも「その日の記事がある」には数える（二重投稿にしない）
      }
      return { slug, title, source: "blob" };
    }
    const local = this.localPosts().find((p) => p.date === today);
    return local ? { slug: local.slug, title: local.title, source: "local" } : null;
  }

  async acquireLock(today: string): Promise<LockResult> {
    const done = await this.todaysPost(today);
    if (done) return { ok: false, reason: `今日の記事は公開済みです（${done.slug}）` };
    const lock = await this.takeLock(lockPath(today), "今日の記事を書く実行が、ほかで動いています");
    if (!lock.ok) return lock;
    // 鍵を取る間に、ほかの実行が公開を終えて鍵を消していた場合
    const again = await this.todaysPost(today);
    if (again) {
      await this.release(lock.ref);
      return { ok: false, reason: `今日の記事は公開済みです（${again.slug}）` };
    }
    return lock;
  }

  /** 鍵を取る（無いときだけ作る／15分より古い鍵は ETag が同じときだけ書き換えて引き継ぐ） */
  private async takeLock(p: string, busyReason: string): Promise<LockResult> {
    const body = JSON.stringify({ runId: this.runId, startedAt: new Date().toISOString() });
    if ((await this.ops.create(p, body, JSON_TYPE)) === "created") return { ok: true, ref: p };
    const held = await this.ops.head(p);
    if (!held) {
      // ちょうど前の実行が終わって消した
      if ((await this.ops.create(p, body, JSON_TYPE)) === "created") return { ok: true, ref: p };
      return { ok: false, reason: "同じ時刻に別の実行が始まったため、こちらは止めました" };
    }
    if (Date.now() - Date.parse(held.uploadedAt) < LOCK_STALE_MS) {
      // 自分が置いた鍵が、送り直しで「すでにある」と返った場合は、自分の鍵
      const raw = await this.ops.read(p, { fresh: true }).catch(() => null);
      if (raw?.includes(this.runId)) return { ok: true, ref: p };
      return { ok: false, reason: busyReason };
    }
    if ((await this.ops.replace(p, body, JSON_TYPE, held.etag)) === "replaced") return { ok: true, ref: p };
    return { ok: false, reason: "同じ時刻に別の実行が始まったため、こちらは止めました" };
  }

  /** 既存の記事：content/blog（Git）＋ Blob の記事 */
  async listExisting(): Promise<ExistingPost[]> {
    const fromGit: ExistingPost[] = this.localPosts().map(({ slug, title, category }) => ({ slug, title, category }));
    if (fromGit.length === 0) {
      // content/blog が関数に同梱されていない（next.config.ts の outputFileTracingIncludes）と、書いたテーマをまた選んでしまう
      throw new Error("content/blog の記事を読めませんでした。重複記事を作らないよう、今日は投稿しません");
    }
    const seen = new Set(fromGit.map((p) => p.slug));
    const fromBlob: ExistingPost[] = [];
    for (const e of (await this.ops.list(POSTS_PREFIX)).filter((x) => x.pathname.endsWith(".md"))) {
      const fileSlug = slugFromPath(e.pathname);
      let post: ExistingPost = { slug: fileSlug, title: "", category: "" };
      try {
        const raw = await this.ops.read(e.pathname);
        if (raw === null) continue; // 一覧と読み出しの間に消された
        const p = parsePostFile(raw, fileSlug);
        post = { slug: p.slug, title: p.title, category: p.category };
      } catch {
        // 読めない記事も、ファイル名の slug で数える（同じテーマを書かない）
      }
      if (!seen.has(post.slug)) fromBlob.push(post);
    }
    return [...fromGit, ...fromBlob];
  }

  async save(ref: string, today: string, slug: string, file: string) {
    try {
      const done = await this.todaysPost(today);
      if (done) throw new Error(`保存の直前に、同じ日の記事が見つかりました（${done.slug}）。ほかの実行が先に公開したため、こちらは保存しません`);
      // サイトと同じ読み方で読み戻せることを確かめてから置く
      const back = parsePostFile(file, slug);
      if (back.slug !== slug || !back.title) throw new Error("記事のファイルをサイトと同じ形で読み戻せませんでした");
      const pathname = postPath(today, slug);
      if ((await this.ops.create(pathname, file, "text/markdown; charset=utf-8")) === "exists") {
        throw new Error(`同じ名前の記事がすでにあります（${pathname}）`);
      }
      return { slug, location: pathname };
    } finally {
      await this.release(ref);
    }
  }

  async release(ref: string) {
    if (!ref.startsWith("blog/locks/")) return;
    await this.ops.remove(ref).catch((e) => console.warn("[blog] 鍵を消せませんでした（15分たつと、次の実行が古い鍵として引き継ぎます）", e));
  }

  // ─── 記事が検査に落ちたテーマ（実行の記録 blog/runs/ の failedAttempts から） ───

  async failedTopicsToday(today: string): Promise<Set<string>> {
    return new Set((await this.failedTopicsOn([today])).map((f) => f.slug));
  }

  async recentFailedTopics(days: number): Promise<FailedTopic[]> {
    const now = Date.now();
    return this.failedTopicsOn(Array.from({ length: days }, (_, i) => todayStr(new Date(now - i * 86_400_000))));
  }

  /** その日々の記事の回（main・backup）の記録から、記事が検査に落ちたテーマを集める。記録を読めなくても止めない（空として続ける） */
  private async failedTopicsOn(dates: string[]): Promise<FailedTopic[]> {
    try {
      const entries = (await Promise.all(dates.map((d) => this.ops.list(`${RUNS_PREFIX}${d}/`)))).flat();
      const runs = entries
        .map((e) => ({ e, name: parseRunPath(e.pathname) }))
        .filter(({ name }) => name && name.slot !== "topics" && (name.status === "failed" || name.status === "published"));
      const found = await mapLimit(runs, 6, async ({ e, name }) => {
        try {
          const raw = await this.ops.read(e.pathname);
          const rec = (raw ? JSON.parse(raw) : null) as { failedAttempts?: unknown } | null;
          const attempts = rec && Array.isArray(rec.failedAttempts) ? (rec.failedAttempts as Record<string, unknown>[]) : [];
          return attempts
            .filter((a) => a && typeof a.slug === "string")
            .map((a) => ({
              date: name!.date,
              slug: a.slug as string,
              title: typeof a.title === "string" ? a.title : "",
              problems: Array.isArray(a.problems) ? a.problems.map(String) : [],
            }));
        } catch {
          return [];
        }
      });
      return found.flat();
    } catch (e) {
      console.warn("[blog] 実行の記録を読めませんでした（落ちたテーマを避けずに続けます）", e);
      return [];
    }
  }

  // ─── Claude が考えたテーマの一覧（blog/state/topics-auto.json） ───

  async readAutoTopics(): Promise<AutoTopic[]> {
    const raw = await this.ops.read(TOPICS_AUTO_PATH, { fresh: true });
    return raw === null ? [] : parseTopicsFile(raw).usable;
  }

  /** 一覧の鍵を取る（ほかの実行が書き換え中なら、少し待って取り直す） */
  private async takeTopicsLock(): Promise<string> {
    let last = "";
    for (let i = 0; i < TOPICS_LOCK_TRIES; i++) {
      if (i > 0) await new Promise((r) => setTimeout(r, TOPICS_LOCK_WAIT_MS));
      const lock = await this.takeLock(TOPICS_LOCK_PATH, "テーマの一覧を、ほかの実行が書き換えています");
      if (lock.ok) return lock.ref;
      last = lock.reason;
    }
    throw new Error(`テーマの一覧の鍵を取れませんでした（${last}）`);
  }

  async addAutoTopics(topics: AutoTopic[], conflict: (t: AutoTopic, current: AutoTopic[]) => string | null): Promise<AddTopicsResult> {
    const ref = await this.takeTopicsLock();
    try {
      // 鍵を持ったまま、今の一覧を読み直す（ETag を先に取り、書くときに同じかを確かめる）
      const held = await this.ops.head(TOPICS_AUTO_PATH);
      const raw = held ? await this.ops.read(TOPICS_AUTO_PATH, { fresh: true }) : null;
      if (held && raw === null) throw new Error(`${TOPICS_AUTO_PATH} を読めませんでした（書き換えません）`);
      const file = raw === null ? { topics: [] as unknown[], usable: [] as AutoTopic[] } : parseTopicsFile(raw);
      const { added, dropped } = mergeTopics(file.usable, topics, conflict);
      if (added.length > 0) {
        // 今ある項目（形の崩れたものも）はそのまま残し、後ろに足す
        const body = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), topics: [...file.topics, ...added] }, null, 2);
        const r = held ? await this.ops.replace(TOPICS_AUTO_PATH, body, JSON_TYPE, held.etag) : await this.ops.create(TOPICS_AUTO_PATH, body, JSON_TYPE);
        if (r !== "replaced" && r !== "created") throw new Error(`${TOPICS_AUTO_PATH} が書き換えの途中で変わりました（今回は足しません）`);
      }
      return { added, dropped, pool: [...file.usable, ...added] };
    } finally {
      await this.release(ref);
    }
  }

  async updateAutoTopics(updates: { slug: string; fields: Partial<AutoTopic> }[]): Promise<AutoTopic[]> {
    const ref = await this.takeTopicsLock();
    try {
      // 鍵を持ったまま読み直し、slug が同じ項目に印を重ねる（項目は消さない・並びも変えない・知らない項目はそのまま）
      const held = await this.ops.head(TOPICS_AUTO_PATH);
      const raw = held ? await this.ops.read(TOPICS_AUTO_PATH, { fresh: true }) : null;
      if (!held || raw === null) throw new Error(`${TOPICS_AUTO_PATH} を読めませんでした（書き換えません）`);
      const file = parseTopicsFile(raw);
      const topics = applyTopicUpdates(file.topics, updates);
      const body = JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), topics }, null, 2);
      const r = await this.ops.replace(TOPICS_AUTO_PATH, body, JSON_TYPE, held.etag);
      if (r !== "replaced") throw new Error(`${TOPICS_AUTO_PATH} が書き換えの途中で変わりました（今回は印を付けません）`);
      return topics.filter(isUsableAutoTopic);
    } finally {
      await this.release(ref);
    }
  }

  async recordTopicsRun(result: TopicsRunResult): Promise<string | undefined> {
    const now = new Date();
    const body = JSON.stringify({ at: now.toISOString(), slot: "topics", ...result }, null, 2);
    try {
      // 同じ秒に同じ結果の記録がもう1つあれば（毎朝の回とその場の補充が重なったときなど）、名前の後ろに -2・-3 を付ける
      for (let n = 1; n <= 5; n++) {
        const pathname = runPath(todayStr(now), jstTime(now), "topics", result.status, n === 1 ? undefined : String(n));
        if ((await this.ops.create(pathname, body, JSON_TYPE)) === "created") return pathname;
      }
      return undefined;
    } catch (e) {
      console.warn("[blog] テーマの補充の記録を残せませんでした", e);
      return undefined;
    }
  }
}
