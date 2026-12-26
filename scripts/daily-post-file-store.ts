import fs from "node:fs";
import path from "node:path";
import { parsePostFile } from "../lib/blog";
import type { AddTopicsResult, AutoTopic, ExistingPost, FailedTopic, LockResult, PostStore } from "../lib/daily-post";
import { applyTopicUpdates, mergeTopics } from "../lib/daily-post-store";
import type { TopicsRunResult } from "../lib/daily-post-topics";

/**
 * content/blog に書く（GitHub の方式。予備）。scripts/generate-daily-post.ts を、.github/workflows/daily-blog.yml の
 * legacy=yes で手で動かしたときだけ使う。サイトの関数には入れない（フォルダを引数で受けるので、lib/ に置かない）。
 * その日（日本時間）の記事（ファイル名が「YYYY-MM-DD-」で始まる）がすでにあれば書かない。dir は試験用
 */
export class FileStore implements PostStore {
  kind = "file" as const;
  /** Claude が考えたテーマ（GitHub の方式では保存しない。この実行の中でだけ使う） */
  private pool: AutoTopic[] = [];
  constructor(readonly dir = path.join(process.cwd(), "content", "blog")) {}

  private files(): string[] {
    if (!fs.existsSync(this.dir)) return [];
    return fs.readdirSync(this.dir).filter((f) => f.endsWith(".md"));
  }

  async acquireLock(today: string): Promise<LockResult> {
    const done = this.files().find((f) => f.startsWith(`${today}-`));
    if (done) return { ok: false, reason: `今日の記事は公開済みです（${done}）` };
    return { ok: true, ref: "file" };
  }

  async listExisting(): Promise<ExistingPost[]> {
    return this.files().map((f) => {
      const p = parsePostFile(fs.readFileSync(path.join(this.dir, f), "utf8"), f.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""));
      return { slug: p.slug, title: p.title, category: p.category };
    });
  }

  async save(_ref: string, today: string, slug: string, file: string) {
    fs.mkdirSync(this.dir, { recursive: true });
    const filepath = path.join(this.dir, `${today}-${slug}.md`);
    if (fs.existsSync(filepath)) throw new Error(`同じ名前の記事がすでにあります（${filepath}）`);
    fs.writeFileSync(filepath, file, "utf8");
    return { slug, location: filepath };
  }

  async release() {
    // ファイルの方式に鍵は無い（手で1回だけ動かす）
  }

  // GitHub の方式には実行の記録が無い。Claude のテーマも保存しない：用意したテーマを使い切ったあとは、毎回その場で補充する
  async failedTopicsToday(): Promise<Set<string>> {
    return new Set();
  }

  async recentFailedTopics(): Promise<FailedTopic[]> {
    return [];
  }

  async readAutoTopics(): Promise<AutoTopic[]> {
    return [...this.pool];
  }

  async addAutoTopics(topics: AutoTopic[], conflict: (t: AutoTopic, current: AutoTopic[]) => string | null): Promise<AddTopicsResult> {
    const { added, dropped } = mergeTopics(this.pool, topics, conflict);
    this.pool.push(...added);
    return { added, dropped, pool: [...this.pool] };
  }

  async updateAutoTopics(updates: { slug: string; fields: Partial<AutoTopic> }[]): Promise<AutoTopic[]> {
    this.pool = applyTopicUpdates(this.pool, updates);
    return [...this.pool];
  }

  async recordTopicsRun(result: TopicsRunResult): Promise<string | undefined> {
    console.log(JSON.stringify({ evt: "blog.topics", ...result }));
    return undefined;
  }
}
