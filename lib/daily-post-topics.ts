/**
 * ブログのテーマの補充（2026-12-26 から。手本は同じ運営者の cypress の lib/daily-post-topics.ts）。
 *
 * 用意したテーマ（lib/daily-post-curated.ts の TOPICS）を使い切っても毎日の記事が止まらないように、Claude に新しいテーマを考えさせ、
 * 機械の検査を通ったものだけを Vercel Blob の blog/state/topics-auto.json に足していく（消さない）。毎日の記事は
 * 「用意したテーマ → ここのテーマ（古いものから）」の順に使う（書き方・本文の検査は用意したテーマと同じ）。
 *
 *   毎朝 07:35（日本時間）GET /api/cron/daily-post?slot=topics … 未使用のテーマが 30 件を切っていたら補充する。
 *                                                                30 件以上なら Claude を呼ばずに skipped
 *   補充の中身（Claude は 2 回まで）… ① 案を出させる → 機械の検査（下）→ ② 通った案と確認待ちのテーマを、既存のページ
 *       （ブログの記事・これから書くテーマ・コラム・固定ページ）と照らし合わせ、検索意図が同じものを外す（機械の検査だけでは、
 *       文字の似ていない言い換えが混ざるため）。②で通ったテーマにだけ reviewedAt が付き、記事に使えるのはそれだけ。
 *       同じだったものは retired（一覧には残す）
 *   記事の回の中 … 用意したテーマもここのテーマも残っていなければ、その場で1回だけ補充してから書く（lib/daily-post.ts）
 *   記録 … blog/runs/<日付>/<時刻>-topics-<added|skipped|failed>.json（件数・足した題名・外した案と理由・重なりで外したテーマ・
 *       使ったトークンと費用・秒数）
 *
 * 検査（どれかに当たった案は足さない。理由は記録に残す）
 *   - 形：題名 20〜48 文字・slug は英小文字とハイフン（2〜8語）・カテゴリはブログの8つ・検索語・タグ 3〜5 個・検索意図・factsUsed
 *   - factsUsed：lib/daily-post.ts の SITE_FACTS の id であること
 *   - 禁止の語（題名・検索語・タグ）：数字・金額や費用・時期や催し・根拠のない表現・公的な制度・実績や口コミ・店名・地域名
 *   - 重なり：slug が記事（content/blog・Blob）・用意したテーマ・ここのテーマと同じ／
 *     題名が、記事・用意したテーマ・ここのテーマ・コラム（data/column.ts）・お悩みと素材と目的の固定ページ・同じ回のほかの案と近い
 *     （文字の 2-gram の Dice 係数が TITLE_DICE_REJECT 以上）／検索語が、固定ページ（lib/daily-post-owned.ts）・ほかのテーマが受け持つ語と同じ
 *   - 文字が似ていない言い換えは機械では拾えないので、②の確認で外す
 *
 * モデル（lib/daily-post-claude.ts）：① 案は claude-haiku-5-5（adaptive thinking・effort high・ストリーミング・max_tokens 64,000。
 *   上限で切れたら案の数を半分にして1回だけ頼み直す）、② 確認は claude-sonnet-5-5（考える段階なし・effort high）。
 *   要求が 400／404 で断られたら、その段だけ前のモデルの形でやり直す（安全網）
 */

import Anthropic from "@anthropic-ai/sdk";
import {
  PREVIOUS_MODEL,
  REVIEW_MODEL,
  THINKING_OFF,
  TOPICS_MODEL,
  callClaude,
  callOptionsUntil,
  emptyUsage,
  newTrack,
  stopLabel,
  textOf,
  trackSummary,
  type ApiCall,
  type CallLimits,
  type CallOptions,
  type CallUsage,
  type ClaudeTrack,
  type ModelFallback,
  type StepRequest,
} from "./daily-post-claude";
import {
  CATEGORIES,
  SITE,
  SITE_FACTS,
  TOPICS,
  countUnusedTopics,
  pendingAutoTopics,
  topicSeasonText,
  todayStr,
  type AutoTopic,
  type ExistingPost,
  type FailedTopic,
  type PostStore,
} from "./daily-post";
import { OWNED_KEYWORDS } from "./daily-post-owned";
import { fitsUseWindow, seasonOf, seasonPromptLine, windowMonths } from "./season-guard";

/** 未使用のテーマ（用意したテーマ＋ここのテーマ）がこれを下回ったら、毎朝の回が補充する */
export const MIN_UNUSED_TOPICS = 30;
/**
 * 1回の補充で Claude を呼ぶ回数の上限（案を出す1回＋既存のページとの重なりを確かめる1回）。足りなければ次の日の回が足す。
 * 例外：案が max_tokens（上限）で途中で切れたときだけ、案の数を半分にしてもう1回頼む（claude-haiku-5-5 は考える分のトークンも上限に数える）
 */
export const MAX_CALLS_PER_RUN = 2;
/** 題名の近さ（文字の 2-gram の Dice 係数）がこれ以上の案は、言い換えた同じテーマとして外す（手本と同じ値。用意したテーマも同じ線で確かめる） */
export const TITLE_DICE_REJECT = 0.5;
/** 1回に出させる案の数 */
export const CANDIDATES_PER_CALL = 16;
/** 案（JSON）の max_tokens（claude-haiku-5-5。考える分も含む。ストリーミングで受け取る） */
export const TOPICS_MAX_TOKENS = 64_000;
const PREVIOUS_TOPICS_MAX_TOKENS = 16_000;
/** 案を出す1回の上限（claude-haiku-5-5 の effort high は 1 秒に 225 トークンほど。64,000 トークンで 約 285 秒） */
const TOPICS_CALL_MS = 300_000;
/** 案を出す前に、あとの重なりの確認のために残しておく時間 */
const REVIEW_RESERVE_MS = 120_000;
/** 記事の回の中の補充（inline）では、補充のあとに本文と説明文を書く時間も残す */
const INLINE_ARTICLE_RESERVE_MS = 200_000;
/** 案を出す1回を始めるのに要る時間（これより短ければ始めない） */
const TOPICS_MIN_MS = 60_000;
/** 最近落ちたテーマとして避ける日数 */
const RECENT_FAILED_DAYS = 14;

// ─── 文字の比べ方 ───────────────────────────────────────────────────────────

/** 題名の比べ方：空白・かっこ・区切りの記号を除き、小文字にする */
const normTitle = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[\s「」『』（）()【】［］[\]：:・、。，,．.！？!?｜|〜~…\-－―—"'“”‘’]/g, "")
    .toLowerCase();

function bigrams(s: string): Set<string> {
  const t = normTitle(s);
  const g = new Set<string>();
  for (let i = 0; i < t.length - 1; i++) g.add(t.slice(i, i + 2));
  return g;
}

function diceOf(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let common = 0;
  for (const x of a) if (b.has(x)) common++;
  return (2 * common) / (a.size + b.size);
}

/** 題名の近さ（文字の 2-gram の Dice 係数、0〜1） */
export const titleDice = (a: string, b: string) => diceOf(bigrams(a), bigrams(b));

/**
 * 検索語の比べ方：全角半角をそろえ、小文字にし、語の並びを問わない（「畳 カビ」と「カビ 畳」は同じ）。
 * 「張り替え・貼り替え・張替・はりかえ」は「張替え」に、「ふすま」は「襖」、「しょうじ」は「障子」にそろえる
 */
export const normalizeKeyword = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/(?:張り?|貼り?|はり)(?:替え?|換え?|かえ)/g, "張替え")
    .replace(/ふすま/g, "襖")
    .replace(/しょうじ/g, "障子")
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");

// ─── 禁止の語 ─────────────────────────────────────────────────────────────────

const AREA_RE =
  /東京|都内|葛飾|亀有|金町|新小岩|柴又|高砂|青戸|青砥|立石|四つ木|四ツ木|堀切|お花茶屋|奥戸|水元|足立|江戸川|墨田|江東|荒川|台東|千代田|中央区|港区|新宿|渋谷|豊島|文京|品川|目黒|世田谷|大田区|杉並|中野区|練馬|板橋|北区|神奈川|埼玉|千葉|松戸|市川|横浜|川崎|群馬|栃木|茨城|大阪|名古屋|京都|福岡|札幌|熊本|全国|都道府県|市区町村/;

/** 題名・検索語・タグに入れない語（記事を書くルール・サイトの方針・「確かめられない数・日付・制度を書かない」から） */
export const BANNED_IN_TOPIC: { re: RegExp; why: string }[] = [
  { re: /[0-9０-９]/, why: "数字（数・年・日付・金額はサイトの事実に無い）" },
  { re: /料金|費用|相場|価格|値段|いくら|無料|格安|安い|安く|割引|値引|万円|千円/, why: "料金・費用（金額は料金ページが受け持つ）" },
  { re: /キャンペーン|セール|期間限定|イベント|今年|来年|昨年|今月|来月|年末|年始|最新|速報|新商品/, why: "時期・催し・新しさ（何年たっても読めるテーマにする）" },
  { re: /必ず|絶対|no\.?\s*1|ナンバーワン|保証|最安|最強|日本一|業界初|唯一|確実|完璧/i, why: "根拠のない表現（記事を書くルールで使わない語）" },
  { re: /補助|助成|給付|減税|税金|法律|条例|民法|ガイドライン|統計|アレルギー|喘息|病気/, why: "公的な制度・法令・統計・健康の効果（確かめられる出典が無い）" },
  { re: /実績|口コミ|評判|お客様の声|体験談|事例|ランキング|おすすめ業者|資格/, why: "実績・口コミ・資格（サイトに確かめられる事実が無い）" },
  { re: /葛飾畳店|サイプレス|ニトリ|ダイケン|セキスイ|大建|積水/, why: "店名・会社名・商品名" },
  { re: AREA_RE, why: "地域名（地域の検索語は対応エリアのページが受け持つ）" },
];

// ─── 材料（既存の記事・テーマ・コラム・固定ページの検索語） ─────────────────────

type TitleRef = { title: string; where: string; grams: Set<string> };

export type TopicContext = {
  today: string;
  existing: ExistingPost[];
  pool: AutoTopic[];
  recentFailed: FailedTopic[];
  columns: { slug: string; title: string; keyword?: string }[];
  /** 固定ページの題名（お悩み・素材・目的。題名の近さを比べる相手） */
  pages: { url: string; title: string }[];
  /** 正規化した検索語 → 受け持つページ */
  owned: Map<string, string>;
  /** プロンプトに載せる「固定ページが受け持つ検索語」 */
  ownedForPrompt: string[];
};

/** コラム（/column）の題名と、お悩み・素材・目的の固定ページの題名。データが大きいので、補充するときだけ読む */
export async function loadPageTitles(): Promise<{ columns: TopicContext["columns"]; pages: TopicContext["pages"] }> {
  const [{ COLUMN_ARTICLES }, { PROBLEMS }, { PROBLEM_PAGES }, { MATERIALS }, { PURPOSE_PAGES }] = await Promise.all([
    import("@/data/column"),
    import("@/data/problems"),
    import("@/data/problems-pages"),
    import("@/data/materials"),
    import("@/data/purpose"),
  ]);
  return {
    columns: COLUMN_ARTICLES.map((c) => ({ slug: c.slug, title: c.title })),
    pages: [
      ...PROBLEMS.map((p) => ({ url: `/problems/${p.slug}`, title: p.title })),
      ...PROBLEM_PAGES.map((p) => ({ url: `/problems/${p.slug}`, title: p.h1 })),
      ...MATERIALS.map((m) => ({ url: `/materials/${m.slug}`, title: m.name })),
      ...PURPOSE_PAGES.map((p) => ({ url: `/purpose/${p.slug}`, title: p.h1 })),
    ],
  };
}

export async function buildTopicContext(existing: ExistingPost[], pool: AutoTopic[], recentFailed: FailedTopic[]): Promise<TopicContext> {
  const { columns, pages } = await loadPageTitles();
  const owned = new Map<string, string>();
  const ownedForPrompt: string[] = [];
  const own = (kw: string, owner: string, show: boolean) => {
    const k = normalizeKeyword(kw);
    if (!k || owned.has(k)) return;
    owned.set(k, owner);
    if (show) ownedForPrompt.push(`- ${kw} → ${owner}`);
  };
  for (const p of OWNED_KEYWORDS) for (const kw of p.keywords) own(kw, p.url, true);
  // 用意したテーマとここのテーマの検索語も受け持ち（題名をプロンプトに載せるので、語は載せない）
  for (const t of TOPICS) own(t.tags[0], `テーマ「${t.title}」`, false);
  for (const t of pool) if (t.keyword) own(t.keyword, `テーマ「${t.title}」`, false);
  return { today: todayStr(), existing, pool, recentFailed, columns, pages, owned, ownedForPrompt };
}

/** 案と比べる題名（記事・用意したテーマ・ここのテーマ・コラム・固定ページ） */
function titleRefs(ctx: TopicContext): TitleRef[] {
  const refs: TitleRef[] = [];
  const seen = new Set<string>();
  const add = (title: string, where: string) => {
    if (!title || seen.has(title)) return;
    seen.add(title);
    refs.push({ title, where, grams: bigrams(title) });
  };
  for (const p of ctx.existing) add(p.title, "ブログの記事");
  for (const t of TOPICS) add(t.title, "用意したテーマ");
  for (const t of ctx.pool) add(t.title, "Claude が考えたテーマ");
  for (const c of ctx.columns) add(c.title, "コラム");
  for (const p of ctx.pages) add(p.title, "固定ページ");
  return refs;
}

// ─── Claude に案を出させる ────────────────────────────────────────────────────

const FACT_IDS = SITE_FACTS.map((f) => f.id);

const TOPICS_SCHEMA = {
  type: "object",
  properties: {
    topics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string", description: "記事タイトル（日本語・28〜40文字）" },
          slug: { type: "string", description: "URL 用（英小文字とハイフンだけ。2〜6語。数字は使わない）" },
          category: { type: "string", enum: CATEGORIES },
          keyword: { type: "string", description: "この記事で狙う検索語を1つ（語の間は半角スペース）" },
          tags: { type: "array", items: { type: "string" }, description: "関連する検索語を3〜5個（keyword を含める）" },
          searchIntent: { type: "string", description: "検索する人が知りたいこと（1文）" },
          factsUsed: { type: "array", items: { type: "string", enum: FACT_IDS }, description: "拠り所にしたサイトの事実の id（1つ以上）" },
        },
        required: ["title", "slug", "category", "keyword", "tags", "searchIntent", "factsUsed"],
        additionalProperties: false,
      },
    },
  },
  required: ["topics"],
  additionalProperties: false,
};

export type RejectedCandidate = { title: string; slug: string; reasons: string[] };

const SEASONS = ["冬", "冬", "春", "春", "春", "夏", "夏", "夏", "秋", "秋", "秋", "冬"];

/**
 * 題材が記事になりそうな期間（今日から数えた日数）。いま選べる未使用の数＝記事になるまでの日数（毎日1本）、その先 45 日。
 * 季節の見張り：プロンプトの一文と、案の検査（validateCandidates）が同じ期間を見る
 */
export function topicUseWindow(ctx: Pick<TopicContext, "today" | "existing" | "pool">): { from: number; to: number } {
  const from = countUnusedTopics(ctx.existing, ctx.pool, ctx.today);
  return { from, to: from + 45 };
}

export function buildTopicsPrompt(ctx: TopicContext, count: number = CANDIDATES_PER_CALL): string {
  const usedSlugs = new Set(ctx.existing.map((p) => p.slug));
  const posts = [...new Map(ctx.existing.filter((p) => p.title).map((p) => [p.title, p])).values()];
  const curatedLeft = TOPICS.filter((t) => !usedSlugs.has(t.slug));
  const season = SEASONS[Number(ctx.today.slice(5, 7)) - 1] ?? "";
  const list = (items: string[]) => (items.length > 0 ? items.join("\n") : "（なし）");
  return `${SITE.name}のブログ（/blog）で、これから書く記事のテーマ案を ${count} 個出してください。
今日は ${ctx.today}（日本時間・${season}）です。
${seasonPromptLine(ctx.today, topicUseWindow(ctx))}

# 条件
- 下の「既存のブログ記事」「用意済みのテーマ」「Claude が考えたテーマ」「コラム」「固定ページ」のどれとも検索意図が重ならないこと。言い換え、対象や場面を絞っただけ、「コツ」「方法」「ポイント」など切り口の言葉を変えただけも不可（例：「畳のカビ対策」があれば「梅雨の和室のカビを防ぐコツ」も不可。「表替えと新調の違い」があれば「畳替えの種類の選び方」も不可）。案どうしも重ねない
- 畳・襖・障子・和室の、具体的で絞り込まれた困りごとにする（ある物を置く・こぼす・外す・運ぶ・しまうときの扱い、部分の名前と役目、傷みの見分け、業者に頼む前の準備、賃貸・寺院・旅館・店舗・施設ならではの場面など）
- 読者がその記事だけで次の行動（自分で直す・様子を見る・相談する）を決められるテーマにする
- 金額・費用相場・見積もりの安さを主題にしない（金額は料金ページが受け持つ）
- タイトル・keyword・tags に数字を使わない（「5つの」「2026年」も不可）。日付・年・期間限定の話題・催し・新商品の話題も不可
- 「必ず」「絶対」「最安」「No.1」「保証」など、根拠のない表現を使わない
- 補助金・法律・条例・ガイドライン・統計・病気やアレルギーの話をテーマにしない（確かめられる出典が無い）
- 施工の実績・口コミ・お客様の声・資格を前提にしない。店名・ほかの会社や商品の名前を入れない
- 地域名（都道府県・区市町村・駅名）を入れない（地域の検索語は対応エリアのページが受け持つ）
- 下の「固定ページが受け持つ検索語」を、そのまま keyword にしない（1つの検索意図には1つのページ）
- カテゴリ（${CATEGORIES.join(" / ")}）が偏らないように散らす
- 拠り所にしてよい事実は「サイトの事実」と、だれが確かめても変わらない一般の知識だけ。テーマごとに使った事実の id を factsUsed に書く
- title は 28〜40 文字。検索されやすい具体的な語を前半に置き、「｜」で主題と補足を分けてよい（既存のタイトルの書き方に合わせる）
- slug は英小文字とハイフンだけ（2〜6語。数字は使わない）。既存の slug と同じにしない
- keyword は狙う検索語を1つ（語の間は半角スペース）。tags は関連する語を3〜5個（keyword を含める）。searchIntent は検索する人が知りたいことを1文で

# サイトの事実（id: 内容）
${SITE_FACTS.map((f) => `- ${f.id}: ${f.text}`).join("\n")}

# 固定ページが受け持つ検索語（keyword にしない）
${list(ctx.ownedForPrompt)}

# 既存のブログ記事（タイトル／slug）
${list(posts.map((p) => `- ${p.title}／${p.slug}`))}

# 用意済みでまだ記事にしていないテーマ（これから書く。重ねない）
${list(curatedLeft.map((t) => `- ${t.title}`))}

# Claude が考えたテーマ（まだ記事にしていないものを含む。重ねない）
${list(ctx.pool.filter((t) => !t.retired).map((t) => `- ${t.title}（keyword: ${t.keyword}）`))}

# 既存のページと検索意図が同じだったため外したテーマ（似た案を出さない）
${list(ctx.pool.filter((t) => t.retired).map((t) => `- ${t.title}：${t.retiredReason ?? ""}`))}

# コラム（/column）のタイトル（重ねない）
${list(ctx.columns.map((c) => `- ${c.title}`))}

# 固定ページのタイトル（お悩み・素材・目的。重ねない）
${list(ctx.pages.map((p) => `- ${p.title}`))}

# 最近、記事が検査に落ちたテーマ（似たテーマを出さない）
${list(ctx.recentFailed.map((f) => `- ${f.title}：${f.problems.join("・")}`))}`;
}

/** 時間の決め方（案は重なりの確認の時間を残す。記事の回の中では本文と説明文の時間も残す） */
function topicsLimits(trigger: "cron" | "inline"): CallLimits {
  return { maxMs: TOPICS_CALL_MS, reserveMs: REVIEW_RESERVE_MS + (trigger === "inline" ? INLINE_ARTICLE_RESERVE_MS : 0), minMs: TOPICS_MIN_MS };
}

/** 案の要求（いまの形と、安全網で使う前のモデルの形） */
export function topicsRequest(ctx: TopicContext, count: number = CANDIDATES_PER_CALL, trigger: "cron" | "inline" = "cron"): StepRequest {
  const system = `あなたは${SITE.name}（${SITE.business}）のブログの編集者です。読者は、和室のある住まいの人と、賃貸物件・寺院・旅館・店舗・施設の担当者です。`;
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: buildTopicsPrompt(ctx, count) }];
  const format = { type: "json_schema" as const, schema: TOPICS_SCHEMA };
  return {
    step: "topics",
    next: { model: TOPICS_MODEL, max_tokens: TOPICS_MAX_TOKENS, system, messages, thinking: { type: "adaptive" }, output_config: { effort: "high", format } },
    stream: true,
    previous: { model: PREVIOUS_MODEL, max_tokens: PREVIOUS_TOPICS_MAX_TOKENS, system, messages, output_config: { format } },
    limits: topicsLimits(trigger),
  };
}

/** Claude に案を出させる（JSON。最後まで書き終えていなければ例外。上限で切れたときは stopReason: "max_tokens" を付ける） */
async function requestCandidates(
  client: Anthropic,
  ctx: TopicContext,
  call: CallOptions,
  count: number,
  trigger: "cron" | "inline",
  track: ClaudeTrack,
  log: (msg: string) => void,
): Promise<{ topics: unknown[] }> {
  const { message } = await callClaude(client, topicsRequest(ctx, count, trigger), call, track, log);
  if (message.stop_reason !== "end_turn") {
    throw Object.assign(new Error(`テーマ案を受け取れませんでした（stop_reason: ${stopLabel(message)}）`), { stopReason: message.stop_reason });
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(textOf(message));
  } catch {
    throw new Error("テーマ案の JSON を読めませんでした");
  }
  const topics = (parsed as { topics?: unknown }).topics;
  return { topics: Array.isArray(topics) ? topics : [] };
}

// ─── 検査 ─────────────────────────────────────────────────────────────────────

const SLUG_RE = /^[a-z]+(?:-[a-z]+){1,7}$/;
const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * 案を機械で検査する。通った案は AutoTopic（tags の先頭は keyword）、落ちた案は理由つき。
 * 案どうしも比べる（先に通った案と近いものは外す）
 */
export function validateCandidates(raw: unknown[], ctx: TopicContext, createdAt: string): { accepted: AutoTopic[]; rejected: RejectedCandidate[] } {
  const accepted: AutoTopic[] = [];
  const rejected: RejectedCandidate[] = [];
  const refs = titleRefs(ctx);
  const takenSlugs = new Set<string>([...ctx.existing.map((p) => p.slug), ...TOPICS.map((t) => t.slug), ...ctx.pool.map((t) => t.slug)]);
  const owned = new Map(ctx.owned);
  const useWin = topicUseWindow(ctx);

  for (const item of raw) {
    const c = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const title = str(c.title);
    const slug = str(c.slug).toLowerCase();
    const category = str(c.category);
    const keyword = str(c.keyword).replace(/\s+/g, " ");
    const searchIntent = str(c.searchIntent);
    const rawTags = Array.isArray(c.tags) ? c.tags.map(str).filter(Boolean) : null;
    const factsUsed = Array.isArray(c.factsUsed) ? c.factsUsed.map(str).filter(Boolean) : null;
    const reasons: string[] = [];

    // 形
    if (!title) reasons.push("title が無い");
    else if (title.length < 20 || title.length > 48) reasons.push(`title の長さ ${title.length} 文字（20〜48）`);
    if (!SLUG_RE.test(slug)) reasons.push(`slug「${slug}」の形（英小文字とハイフン、2〜8語）`);
    if (!CATEGORIES.includes(category)) reasons.push(`category「${category}」はサイトのカテゴリに無い`);
    if (keyword.length < 2 || keyword.length > 30) reasons.push(`keyword の長さ（2〜30 文字）`);
    if (searchIntent.length < 5 || searchIntent.length > 150) reasons.push("searchIntent の長さ（5〜150 文字）");
    let tags: string[] = [];
    if (!rawTags) reasons.push("tags が無い");
    else {
      const seen = new Set<string>();
      tags = [keyword, ...rawTags].filter((t) => t && !seen.has(normalizeKeyword(t)) && seen.add(normalizeKeyword(t))).slice(0, 5);
      if (tags.length < 3) reasons.push(`tags が ${tags.length} 個（3〜5）`);
      if (tags.some((t) => t.length > 30)) reasons.push("tags に長すぎる語（30 文字まで）");
    }
    if (!factsUsed || factsUsed.length === 0) reasons.push("factsUsed が無い");
    else {
      const unknown = factsUsed.filter((f) => !FACT_IDS.includes(f));
      if (unknown.length > 0) reasons.push(`factsUsed にサイトの事実に無い id（${unknown.join("・")}）`);
    }

    // 禁止の語（題名・検索語・タグ）
    for (const { re, why } of BANNED_IN_TOPIC) {
      const hit = [title, keyword, ...tags].map((s) => s.match(re)?.[0]).find(Boolean);
      if (hit) reasons.push(`禁止の語「${hit}」：${why}`);
    }

    // 重なり
    if (slug && takenSlugs.has(slug)) reasons.push(`slug「${slug}」はすでに使われている（記事・用意したテーマ・Claude のテーマ・同じ回の案）`);
    if (title) {
      const g = bigrams(title);
      let best: { ref: TitleRef; d: number } | null = null;
      for (const ref of refs) {
        const d = diceOf(g, ref.grams);
        if (!best || d > best.d) best = { ref, d };
      }
      if (best && best.d >= TITLE_DICE_REJECT) reasons.push(`題名が${best.ref.where}「${best.ref.title}」と近い（${best.d.toFixed(2)}）`);
    }
    // 季節（記事になる頃に合わない題材は外す。季節の語が無い題材はいつでも通る）
    if (title && !fitsUseWindow(seasonOf(topicSeasonText({ title, tags })).months, ctx.today, useWin)) {
      const ss = seasonOf(topicSeasonText({ title, tags }));
      const months = windowMonths(ctx.today, useWin);
      reasons.push(`季節が合わない（${ss.words.join("・")}：${ss.months.join("・")}月。この題材は${months[0]}月〜${months[months.length - 1]}月ごろに記事になる）`);
    }
    const nk = normalizeKeyword(keyword);
    if (nk && owned.has(nk)) reasons.push(`検索語「${keyword}」は ${owned.get(nk)} が受け持つ`);

    if (reasons.length > 0) {
      rejected.push({ title, slug, reasons });
      continue;
    }
    const topic: AutoTopic = { title, slug, category, tags, keyword, searchIntent, factsUsed: factsUsed!, source: "auto", createdAt };
    accepted.push(topic);
    takenSlugs.add(slug);
    refs.push({ title, where: "同じ回の案", grams: bigrams(title) });
    owned.set(nk, `同じ回の案「${title}」`);
  }
  return { accepted, rejected };
}

/** 一覧（Blob）を読み直したときの重なり（ほかの実行が先に足したテーマと重なる案を外す） */
export function conflictWithPool(t: AutoTopic, current: AutoTopic[]): string | null {
  if (current.some((x) => x.slug === t.slug)) return `slug「${t.slug}」が一覧のテーマと同じ（ほかの実行が先に足した）`;
  const g = bigrams(t.title);
  for (const x of current) {
    const d = diceOf(g, bigrams(x.title));
    if (d >= TITLE_DICE_REJECT) return `題名が一覧のテーマ「${x.title}」と近い（${d.toFixed(2)}）`;
  }
  const k = normalizeKeyword(t.keyword);
  if (current.some((x) => x.keyword && normalizeKeyword(x.keyword) === k)) return `検索語「${t.keyword}」が一覧のテーマと同じ`;
  return null;
}

// ─── 既存のページとの重なりを Claude に確かめさせる ─────────────────────────────

/** 1回の確認に載せるテーマの数の上限（新しい案を先に。確認待ちの古いテーマは残りの枠に古いものから。あふれた分は次の回） */
const MAX_REVIEW_PER_CALL = 40;
/**
 * 確認の返事（JSON）の max_tokens。40 件で 5,000 トークン前後（ストリーミングで受け取る。手本と同じ値）
 */
export const REVIEW_MAX_TOKENS = 21_000;
const PREVIOUS_REVIEW_MAX_TOKENS = 16_000;
/** テーマごとに添える「文字の近い既存のページ」の数（確かめる手がかり。判断は一覧全体で） */
const NEAR_TITLES = 5;

const REVIEW_SCHEMA = {
  type: "object",
  properties: {
    verdicts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          slug: { type: "string", description: "確かめたテーマの slug（そのまま写す）" },
          reason: { type: "string", description: "判断の理由（1文）" },
          sameAs: { type: "string", description: "検索意図が同じ相手のタイトル（固定ページは URL）。一覧からそのまま写す。different なら空の文字列" },
          verdict: { type: "string", enum: ["same", "different"] },
        },
        required: ["slug", "reason", "sameAs", "verdict"],
        additionalProperties: false,
      },
    },
  },
  required: ["verdicts"],
  additionalProperties: false,
};

export type Verdict = { verdict: "same" | "different"; sameAs: string; reason: string };

/** 重なりを確かめるプロンプト（確かめるテーマと、照らし合わせる既存のページの一覧） */
export function buildReviewPrompt(ctx: TopicContext, candidates: AutoTopic[]): string {
  const usedSlugs = new Set(ctx.existing.map((p) => p.slug));
  const mine = new Set(candidates.map((t) => t.slug));
  const posts = [...new Map(ctx.existing.filter((p) => p.title).map((p) => [p.title, p])).values()];
  const curatedLeft = TOPICS.filter((t) => !usedSlugs.has(t.slug));
  const approved = ctx.pool.filter((t) => t.reviewedAt && !t.retired && !usedSlugs.has(t.slug) && !mine.has(t.slug));
  const refs = titleRefs({ ...ctx, pool: approved });
  const near = (t: AutoTopic) => {
    const g = bigrams(t.title);
    return refs
      .filter((r) => r.title !== t.title)
      .map((r) => ({ title: r.title, d: diceOf(g, r.grams) }))
      .sort((a, b) => b.d - a.d)
      .slice(0, NEAR_TITLES)
      .map((x) => x.title)
      .join("｜");
  };
  const list = (items: string[]) => (items.length > 0 ? items.join("\n") : "（なし）");
  return `${SITE.name}のブログ（/blog）に、下の「確かめるテーマ」で記事を書く予定です。
書く前に、それぞれのテーマが、すでにあるページ（ブログの記事・これから書くテーマ・コラム・固定ページ）と検索意図が同じでないかを確かめてください。

# 判断の基準
- same（同じ）：そのテーマの keyword で検索した人が、既存のページを読めば用が足りる（同じ問いに答えている）。
  言い換え・語順の入れ替え、対象や場面を少し絞っただけ（「梅雨の〜」「マンションの〜」「賃貸の〜」）、
  「手順」「コツ」「方法」「ポイント」「目安」など切り口の言葉を変えただけ、呼び方を変えただけ（「畳替え」と「畳の張替え」）も same
- different（別）：分野が同じでも、答える問いが違う（例：畳の「家具の脚の跡」と「焦げ跡」は別）
- 固定ページ（サービスの紹介）とは、そのページが狙う検索語と同じ問いに答えるときだけ same（サービスと同じ分野の解説記事は別）
- 迷ったら same にする（似た記事を増やすより、テーマを捨てる方がよい）
- 確かめるテーマどうしも比べる。2つが同じなら、後に書いてある方を same にし、sameAs に前の方のタイトルを書く
- sameAs には、同じと判断した相手のタイトル（固定ページは URL）を一覧からそのまま写す。different なら空の文字列
- reason は判断の理由を1文で。確かめるテーマのすべてに1つずつ、並んでいる順に答える

# 確かめるテーマ（[slug] タイトル／keyword／検索する人が知りたいこと。「近い」は文字の似ている既存のページ）
${candidates.map((t) => `- [${t.slug}] ${t.title}／keyword: ${t.keyword}／${t.searchIntent}\n  近い：${near(t) || "（なし）"}`).join("\n")}

# 既存のブログ記事
${list(posts.map((p) => `- ${p.title}`))}

# これから書くテーマ（用意済み）
${list(curatedLeft.map((t) => `- ${t.title}`))}

# これから書くテーマ（Claude が考えて確認済み）
${list(approved.map((t) => `- ${t.title}`))}

# コラム（/column）
${list(ctx.columns.map((c) => `- ${c.title}`))}

# 固定ページ（タイトル → URL）
${list(ctx.pages.map((p) => `- ${p.title} → ${p.url}`))}

# 固定ページ（狙う検索語 → URL）
${list(ctx.ownedForPrompt)}`;
}

/** 確認の要求（いまの形と、安全網で使う前のモデルの形） */
export function reviewRequest(ctx: TopicContext, candidates: AutoTopic[], trigger: "cron" | "inline" = "cron"): StepRequest {
  const system = `あなたは${SITE.name}のブログの編集者です。同じ検索意図のページがサイトに2つできないように、新しい記事のテーマを既存のページと照らし合わせます。`;
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: buildReviewPrompt(ctx, candidates) }];
  const format = { type: "json_schema" as const, schema: REVIEW_SCHEMA };
  return {
    step: "review",
    next: { model: REVIEW_MODEL, max_tokens: REVIEW_MAX_TOKENS, system, messages, thinking: THINKING_OFF, output_config: { effort: "high", format } },
    stream: true,
    previous: { model: PREVIOUS_MODEL, max_tokens: PREVIOUS_REVIEW_MAX_TOKENS, system, messages, output_config: { format } },
    limits: { reserveMs: trigger === "inline" ? INLINE_ARTICLE_RESERVE_MS : 0 },
  };
}

/** Claude に重なりを確かめさせる（JSON。最後まで書き終えていなければ例外）。slug → 判断 */
async function reviewSameIntent(
  client: Anthropic,
  ctx: TopicContext,
  candidates: AutoTopic[],
  call: CallOptions,
  trigger: "cron" | "inline",
  track: ClaudeTrack,
  log: (msg: string) => void,
): Promise<{ verdicts: Map<string, Verdict> }> {
  const { message } = await callClaude(client, reviewRequest(ctx, candidates, trigger), call, track, log);
  if (message.stop_reason !== "end_turn") {
    throw new Error(`重なりの確認を受け取れませんでした（stop_reason: ${stopLabel(message)}）`);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(textOf(message));
  } catch {
    throw new Error("重なりの確認の JSON を読めませんでした");
  }
  const raw = (parsed as { verdicts?: unknown }).verdicts;
  const verdicts = new Map<string, Verdict>();
  for (const item of Array.isArray(raw) ? raw : []) {
    const v = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
    const slug = str(v.slug);
    if (!slug || verdicts.has(slug) || (v.verdict !== "same" && v.verdict !== "different")) continue;
    verdicts.set(slug, { verdict: v.verdict, sameAs: str(v.sameAs), reason: str(v.reason) });
  }
  return { verdicts };
}

// ─── 補充 ─────────────────────────────────────────────────────────────────────

export type TopicsRunResult = {
  status: "added" | "skipped" | "failed";
  reason?: string;
  /** cron＝毎朝の topics の回／inline＝記事の回の中（テーマが1つも残っていなかったとき） */
  trigger: "cron" | "inline";
  date: string;
  /** 未使用のテーマがこれを下回ったら補充する */
  threshold: number;
  unusedBefore: number;
  unusedAfter: number;
  /** Claude を呼んだ回数（案を出す1回＋重なりを確かめる1回まで。案が上限で切れて頼み直したときは＋1） */
  calls: number;
  /** 一覧に足し、記事に使えるようになった新しいテーマ（機械の検査と重なりの確認を通ったもの） */
  added: { slug: string; title: string; category: string; keyword: string }[];
  /** 機械の検査で外した案と理由（一覧には足さない） */
  rejected: RejectedCandidate[];
  /** 確認待ちだった古いテーマのうち、重なりの確認を通って記事に使えるようになったもの */
  approved: { slug: string; title: string }[];
  /** 既存のページと検索意図が同じだったため、記事に使わないことにしたテーマ（新しい案も古いテーマも。一覧には残す） */
  retired: { slug: string; title: string; reason: string }[];
  /** 確認待ちのまま残ったテーマの数（記事には使わない。次の補充の回が確かめる） */
  pendingAfter: number;
  /** 案を出すモデル */
  model: string;
  /** 重なりを確かめるモデル */
  reviewModel: string;
  /** 合計のトークン（apiCalls の合計） */
  usage: CallUsage;
  /** 費用の目安（米ドル。apiCalls の合計。モデルごとの料金で数える） */
  costUsd: number;
  /** Claude の呼び出しごとのモデル・止まり方・トークン・費用 */
  apiCalls: ApiCall[];
  /** 安全網で前のモデルに戻した段（いまのモデルへの要求が 400／404 で断られたときだけ） */
  modelFallback?: ModelFallback[];
  seconds: number;
  /** 記録の場所（blog/runs/<日付>/<時刻>-topics-<結果>.json） */
  record?: string;
};

const messageOf = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * テーマを補充する（Claude は MAX_CALLS_PER_RUN 回まで）。
 *   1. 案を CANDIDATES_PER_CALL 個出させ、機械の検査を通った案だけ残す
 *   2. 通った案と、確認待ちの古いテーマ（reviewedAt の無いもの）を、既存のページと照らし合わせる
 *      → 検索意図が同じものは retired（一覧には残すが記事には使わない）、別のものには reviewedAt を付ける
 *   3. 一覧の鍵を取って読み直し、新しい案を足し（消さない）、古いテーマには印を付ける
 * 2 の確認が失敗したら、新しい案は確認待ちのまま足す（記事には使わない。次の補充の回が確かめる）。
 * 記録を残し、書いたあとの一覧を返す。失敗しても例外にしない（status: failed と理由）。
 * 一覧に書けなかったときは、確かめて通った案をこの実行の中でだけ使えるように返す
 */
export async function replenishTopics(opts: {
  store: PostStore;
  client: Anthropic;
  call: CallOptions;
  existing: ExistingPost[];
  pool: AutoTopic[];
  trigger: "cron" | "inline";
  log?: (msg: string) => void;
}): Promise<{ result: TopicsRunResult; pool: AutoTopic[] }> {
  const started = Date.now();
  const log = opts.log ?? ((msg: string) => console.log(msg));
  const date = todayStr();
  let pool = opts.pool;
  const unusedBefore = countUnusedTopics(opts.existing, pool);
  const added: AutoTopic[] = [];
  const approved: AutoTopic[] = [];
  const retired: TopicsRunResult["retired"] = [];
  const rejected: RejectedCandidate[] = [];
  const track = newTrack();
  let retryNote = "";
  const notes: string[] = [];
  const note = (msg: string) => {
    notes.push(msg);
    log(msg);
  };
  let calls = 0;
  try {
    const recentFailed = await opts.store.recentFailedTopics(RECENT_FAILED_DAYS);
    const ctx = await buildTopicContext(opts.existing, pool, recentFailed);

    // 1. 案を出させる（上限で途中で切れたら、案の数を半分にして1回だけ頼み直す）
    calls++;
    log(`テーマ案を考えてもらっています（未使用 ${unusedBefore} 件）`);
    let res: { topics: unknown[] };
    try {
      res = await requestCandidates(opts.client, ctx, opts.call, CANDIDATES_PER_CALL, opts.trigger, track, log);
    } catch (e) {
      if ((e as { stopReason?: unknown }).stopReason !== "max_tokens") throw e;
      const half = Math.floor(CANDIDATES_PER_CALL / 2);
      retryNote = `テーマ案が上限（${TOPICS_MAX_TOKENS} トークン）で途中で切れたため、案の数を ${half} 個にして頼み直しました`;
      log(retryNote);
      calls++;
      res = await requestCandidates(opts.client, ctx, opts.call, half, opts.trigger, track, log);
    }
    const v = validateCandidates(res.topics, ctx, new Date().toISOString());
    rejected.push(...v.rejected);
    log(`テーマ案 ${res.topics.length} 件：機械の検査を通った ${v.accepted.length} 件・外した ${v.rejected.length} 件`);

    // 2. 既存のページと検索意図が重ならないかを確かめる（新しい案＋確認待ちの古いテーマ）
    const fresh = v.accepted.slice(0, MAX_REVIEW_PER_CALL);
    const waiting = pendingAutoTopics(opts.existing, pool).slice(0, MAX_REVIEW_PER_CALL - fresh.length);
    let verdicts: Map<string, Verdict> | null = null;
    if (fresh.length + waiting.length > 0) {
      calls++;
      log(`既存のページとの重なりを確かめてもらっています（新しい案 ${fresh.length} 件・確認待ち ${waiting.length} 件）`);
      try {
        const r = await reviewSameIntent(opts.client, ctx, [...fresh, ...waiting], opts.call, opts.trigger, track, log);
        verdicts = r.verdicts;
      } catch (e) {
        note(`重なりの確認に失敗しました（新しい案は確認待ちのまま足し、記事には使いません）：${messageOf(e)}`);
      }
    }
    const reviewedAt = new Date().toISOString();
    /** 判断を印にする（判断が無い＝確認に失敗した・返事に無いテーマは、確認待ちのまま） */
    const mark = (t: AutoTopic): AutoTopic => {
      const vd = verdicts?.get(t.slug);
      if (!vd) return t;
      if (vd.verdict === "different") return { ...t, reviewedAt };
      const retiredReason = `${vd.sameAs ? `「${vd.sameAs}」と` : "既存のページと"}検索意図が同じ：${vd.reason}`.slice(0, 300);
      return { ...t, reviewedAt, retired: true, retiredReason };
    };
    const newTopics = fresh.map(mark);
    const legacy = waiting.map(mark).filter((t) => t.reviewedAt);
    if (verdicts) {
      const missing = [...fresh, ...waiting].filter((t) => !verdicts!.has(t.slug)).length;
      log(`重なりの確認：別 ${[...newTopics, ...legacy].filter((t) => t.reviewedAt && !t.retired).length} 件・同じ ${[...newTopics, ...legacy].filter((t) => t.retired).length} 件・返事に無い ${missing} 件`);
    }

    // 3. 一覧に書く（新しい案を足す → 古いテーマに印を付ける）
    if (newTopics.length > 0) {
      try {
        const saved = await opts.store.addAutoTopics(newTopics, conflictWithPool);
        pool = saved.pool;
        added.push(...saved.added.filter((t) => t.reviewedAt && !t.retired));
        for (const t of saved.added) if (t.retired) retired.push({ slug: t.slug, title: t.title, reason: t.retiredReason ?? "" });
        rejected.push(...saved.dropped.map((d) => ({ title: d.topic.title, slug: d.topic.slug, reasons: [d.reason] })));
      } catch (e) {
        // 一覧に書けなかった（鍵が取れない・一覧の形が壊れている など）。一覧は書き換えない。この実行の中でだけ使う
        note(`テーマの一覧に書けませんでした：${messageOf(e)}`);
        pool = [...pool, ...newTopics.filter((t) => !pool.some((x) => x.slug === t.slug))];
      }
    }
    if (legacy.length > 0) {
      const updates = legacy.map((t) => ({
        slug: t.slug,
        fields: { reviewedAt: t.reviewedAt, ...(t.retired ? { retired: true, retiredReason: t.retiredReason } : {}) },
      }));
      try {
        pool = await opts.store.updateAutoTopics(updates);
        approved.push(...legacy.filter((t) => !t.retired));
        for (const t of legacy) if (t.retired) retired.push({ slug: t.slug, title: t.title, reason: t.retiredReason ?? "" });
      } catch (e) {
        note(`確認待ちのテーマに印を付けられませんでした（次の回にもう一度確かめます）：${messageOf(e)}`);
        const bySlug = new Map(legacy.map((t) => [t.slug, t]));
        pool = pool.map((t) => bySlug.get(t.slug) ?? t);
      }
    }
    if (added.length + approved.length === 0 && notes.length === 0) {
      notes.push("確かめて通ったテーマがありませんでした（機械の検査で外した案は rejected、既存のページと重なったテーマは retired）");
    }
  } catch (e) {
    note(`テーマの補充に失敗しました：${messageOf(e).slice(0, 500)}`);
  }
  const reason = [...(retryNote ? [retryNote] : []), ...notes].join("／").slice(0, 1000);
  const result: TopicsRunResult = {
    status: added.length + approved.length > 0 ? "added" : "failed",
    ...(reason ? { reason } : {}),
    trigger: opts.trigger,
    date,
    threshold: MIN_UNUSED_TOPICS,
    unusedBefore,
    unusedAfter: countUnusedTopics(opts.existing, pool),
    calls,
    added: added.map((t) => ({ slug: t.slug, title: t.title, category: t.category, keyword: t.keyword })),
    rejected,
    approved: approved.map((t) => ({ slug: t.slug, title: t.title })),
    retired,
    pendingAfter: pendingAutoTopics(opts.existing, pool).length,
    model: TOPICS_MODEL,
    reviewModel: REVIEW_MODEL,
    ...trackSummary(track),
    seconds: Math.round((Date.now() - started) / 100) / 10,
  };
  result.record = await opts.store.recordTopicsRun(result);
  return { result, pool };
}

/**
 * 毎朝の topics の回（/api/cron/daily-post?slot=topics）。未使用のテーマ（用意したテーマ＋確認の済んだ Claude のテーマ）が
 * MIN_UNUSED_TOPICS 件以上なら Claude を呼ばずに skipped（確認待ちのテーマは、次に補充する回がまとめて確かめる）。
 * 下回っていれば補充する（Claude は MAX_CALLS_PER_RUN 回まで）。どの結果でも記録を残す
 */
export async function runTopicsSlot(opts: { store: PostStore; client?: Anthropic; deadline?: number; log?: (msg: string) => void }): Promise<TopicsRunResult> {
  const started = Date.now();
  const date = todayStr();
  const empty = {
    trigger: "cron" as const,
    date,
    threshold: MIN_UNUSED_TOPICS,
    calls: 0,
    added: [],
    rejected: [],
    approved: [],
    retired: [],
    model: TOPICS_MODEL,
    reviewModel: REVIEW_MODEL,
    usage: emptyUsage(),
    costUsd: 0,
    apiCalls: [],
  };
  let unused = 0;
  let pending = 0;
  try {
    const existing = await opts.store.listExisting();
    const pool = await opts.store.readAutoTopics();
    unused = countUnusedTopics(existing, pool);
    pending = pendingAutoTopics(existing, pool).length;
    if (unused >= MIN_UNUSED_TOPICS) {
      const result: TopicsRunResult = {
        ...empty,
        status: "skipped",
        reason: `未使用のテーマが ${unused} 件あるため（${MIN_UNUSED_TOPICS} 件以上）、補充しません`,
        unusedBefore: unused,
        unusedAfter: unused,
        pendingAfter: pending,
        seconds: Math.round((Date.now() - started) / 100) / 10,
      };
      result.record = await opts.store.recordTopicsRun(result);
      return result;
    }
    if (!opts.client && !process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY が設定されていません");
    const client = opts.client ?? new Anthropic();
    const { result } = await replenishTopics({
      store: opts.store,
      client,
      call: callOptionsUntil(opts.deadline),
      existing,
      pool,
      trigger: "cron",
      log: opts.log,
    });
    return result;
  } catch (e) {
    const result: TopicsRunResult = {
      ...empty,
      status: "failed",
      reason: (e instanceof Error ? e.message : String(e)).slice(0, 500),
      unusedBefore: unused,
      unusedAfter: unused,
      pendingAfter: pending,
      seconds: Math.round((Date.now() - started) / 100) / 10,
    };
    result.record = await opts.store.recordTopicsRun(result);
    return result;
  }
}
