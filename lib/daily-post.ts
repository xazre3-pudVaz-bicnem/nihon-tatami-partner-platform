/**
 * 毎日1記事を自動生成する（2026-12-26 から。手本は同じ運営者の cypress の lib/daily-post.ts）。
 *
 *   本番：Vercel Cron → app/api/cron/daily-post/route.ts → runDailyPost（保存先は BlobStore＝Vercel Blob）
 *   予備（GitHub の方式。Vercel Cron を止めたときだけ）：scripts/generate-daily-post.ts → runDailyPost（保存先は content/blog）
 *
 * 手順：その日の記事があれば何もしない → 鍵 → テーマを選ぶ → 本文 → 本文の検査 → 説明文（meta description）
 *       → 前付けつきの Markdown にして保存（上書きしない）
 * テーマ：用意したテーマ（lib/daily-post-curated.ts の TOPICS）のうち未使用のものが先。使い切ったら、Claude が考えて検査を通った
 *       テーマ（Vercel Blob の blog/state/topics-auto.json。lib/daily-post-topics.ts。毎朝の topics の回が 30 件を切ったら補充する。
 *       既存のページと検索意図が重ならないことを Claude が確かめたものだけ）を古いものから。それも無ければ、その場で1回だけ補充する。
 * 本文の検査（checkArticle と lib/daily-post-check.ts）に落ちた記事は、公開も下書きもしない。同じ実行の中で別のテーマで書き直す
 *       （最大 3 テーマ。落ちた記事と理由は実行の記録にだけ残す。落ちたテーマはその日はもう試さない）。
 * 保存先の違いは lib/daily-post-store.ts。記事の形は Git の content/blog と同じ（Blob の記事はそのまま content/blog に移せる）。
 * Claude の呼び出し（役割ごとのモデル・安全網・費用の記録）は lib/daily-post-claude.ts。
 */

import Anthropic from "@anthropic-ai/sdk";
import matter from "gray-matter";
import {
  PREVIOUS_MODEL,
  THINKING_OFF,
  WRITER_MODEL,
  callClaude,
  callOptionsUntil,
  newTrack,
  stopCategory,
  stopLabel,
  textOf,
  trackSummary,
  type ApiCall,
  type CallOptions,
  type CallUsage,
  type ClaudeTrack,
  type ModelFallback,
  type StepRequest,
} from "./daily-post-claude";
import { INTERNAL_LINKS, SITE_ORIGIN, factProblems } from "./daily-post-check";
import { TOPICS } from "./daily-post-curated";
import type { TopicsRunResult } from "./daily-post-topics";
import { inSeason, seasonOf } from "./season-guard";

export { callOptionsUntil, type CallOptions } from "./daily-post-claude";
export { TOPICS } from "./daily-post-curated";

// ─── 設定 ────────────────────────────────────────────────────────────────────

/** 記事本文・説明文を書くモデル（テーマ案・重なりの確認のモデルは lib/daily-post-claude.ts）。考える段階なし（thinking: between_tools）・effort high */
export const MODEL = WRITER_MODEL;
/** 本文・説明文の effort */
const WRITER_EFFORT = "high";
/** ブログのカテゴリ（日本語の名前。lib/blog.ts の BLOG_CATEGORIES と同じ：test-daily-post-topics.ts が確かめる） */
export const CATEGORIES = ["畳の基礎知識", "畳工事・張替え", "和室リフォーム", "襖・障子", "賃貸・原状回復", "法人・施設向け", "畳のお手入れ", "費用・業者選び"];

export const SITE = {
  name: "葛飾畳店",
  url: SITE_ORIGIN,
  area: "東京都葛飾区",
  business: "畳工事・襖と障子の張替え・和室リフォーム・内装工事・原状回復",
};

/** 地域に関する記述で使ってよい事実（ここに無い地域情報・数値は書かせない。10月までの生成スクリプトから、そのまま引き継いだ） */
export const AREA_FACTS = `
- 葛飾区は東京23区の北東部。荒川・中川・江戸川などの川に囲まれ、区の多くが東京東部の低地にある
- 東は江戸川を挟んで千葉県松戸市、西〜南は足立区・墨田区・江戸川区と接する
- 主なエリアと駅: 亀有（JR常磐線 亀有駅）、金町（金町駅・京成金町駅）、新小岩（JR総武線 新小岩駅）、柴又（柴又駅・新柴又駅）、高砂（京成高砂駅）、青戸（青砥駅）、立石（京成立石駅）、四つ木（四ツ木駅）、堀切（堀切菖蒲園駅）、お花茶屋（お花茶屋駅）、奥戸・水元（バス便中心の住宅地）
- 住まいの傾向: 駅周辺には分譲マンションや再開発による新しい住まい、四つ木・堀切・立石の周辺などには昭和期からの木造戸建て・アパートが多い地域がある。都営住宅や団地も多い
- 柴又は柴又帝釈天（経栄山題経寺）の門前町
- 都立水元公園と堀切菖蒲園は花菖蒲で知られる
- 梅雨〜夏は高温多湿でカビ・ダニが発生しやすく、冬は乾燥する。1階の和室や北側の部屋、川に近い低地の住まいでは湿気がこもりやすい場合がある
`.trim();

/**
 * Claude がテーマを考えるとき（lib/daily-post-topics.ts）に拠り所にしてよいサイトの事実。サイトに載せている内容だけで、
 * 新しい事実は足さない。テーマ案は factsUsed にここの id を書き、検査で確かめる
 */
export const SITE_FACTS: { id: string; text: string }[] = [
  { id: "company", text: `${SITE.name}は${SITE.business}の相談を受ける店` },
  { id: "services", text: "畳の表替え・裏返し・新調、縁なし畳・和紙畳・樹脂畳、襖・障子・網戸の張替え、壁紙や床の張替え、和室リフォーム、賃貸の原状回復を扱う" },
  { id: "readers", text: "ブログの読者は、和室のある住まいの人、賃貸物件のオーナーと管理会社、寺院・旅館・店舗・介護や保育の施設の担当者" },
  { id: "area", text: `主な対応エリアは${SITE.area}` },
  { id: "process", text: "見積もりは現地で畳床や建具の状態と寸法を確かめてから出す" },
  { id: "categories", text: `ブログのカテゴリは ${CATEGORIES.join(" / ")}` },
];

/**
 * 1回の実行で試すテーマの数の上限。記事が検査に落ちたら、下書きにせず、別のテーマで書き直す
 * （2本目からは、残り時間に収まるときだけ始める）
 */
const MAX_TOPIC_ATTEMPTS = 3;

/** 本文の max_tokens。2,000〜3,000文字の記事に十分な余裕を取る（16,000 を超えるのでストリーミングで受け取る。手本と同じ値） */
export const ARTICLE_MAX_TOKENS = 21_000;
/** 安全網で前のモデル（claude-sonnet-4-6）の形に戻すときの本文の max_tokens */
export const PREVIOUS_ARTICLE_MAX_TOKENS = 16_000;
/** 説明文の max_tokens（16,000 ちょうどはストリーミングなしで送れる） */
export const DESCRIPTION_MAX_TOKENS = 16_000;
const PREVIOUS_DESCRIPTION_MAX_TOKENS = 512;

/** 本文の検査の下限（これを下回るのは書き損じ） */
const MIN_ARTICLE_CHARS = 1_500;
const MIN_ARTICLE_H2 = 2;
/** 最近この日数のうちに検査で落ちたテーマは、ほかに書けるテーマがあるあいだは後回しにする（同じテーマで毎日落ち続けない） */
const FAILED_COOLDOWN_DAYS = 14;

// ─── トピックプール ────────────────────────────────────────────────────────────

export interface Topic {
  title: string;
  slug: string;
  /** カテゴリの日本語の名前（CATEGORIES のどれか） */
  category: string;
  /** 先頭が狙う検索語 */
  tags: string[];
  /** 検索する人が知りたいこと */
  searchIntent?: string;
  /** 書いてよい要点と注意（用意したテーマだけ。確かな一般の知識の範囲を示す） */
  points?: string;
  /** 本文でつなぐページ（lib/daily-post-check.ts の INTERNAL_LINKS にあるもの。用意したテーマだけ） */
  links?: string[];
}

/**
 * Claude が考えて検査を通ったテーマ（Vercel Blob の blog/state/topics-auto.json。lib/daily-post-topics.ts）。
 * 書き方・検査は、用意したテーマと同じ
 */
export interface AutoTopic extends Topic {
  source: "auto";
  /** 一覧に足した時刻（ISO）。古いものから使う */
  createdAt: string;
  /** 狙う検索語（固定ページ・コラムが受け持つ語とは別） */
  keyword: string;
  /** 検索する人が知りたいこと */
  searchIntent: string;
  /** 拠り所にしたサイトの事実（SITE_FACTS の id） */
  factsUsed: string[];
  /**
   * 既存のページと検索意図が重ならないことを Claude が確かめた時刻（lib/daily-post-topics.ts の reviewSameIntent）。
   * これが無いテーマは記事に使わない（次の topics の回で確かめる）
   */
  reviewedAt?: string;
  /** 確かめた結果、既存のページと検索意図が同じだったテーマ（一覧には残すが、記事には使わない） */
  retired?: boolean;
  retiredReason?: string;
}

// ─── ヘルパー ──────────────────────────────────────────────────────────────────

export interface ExistingPost {
  slug: string;
  title: string;
  category: string;
}

/** テーマの出どころ（用意したテーマ＝TOPICS／Claude が考えたテーマ＝blog/state/topics-auto.json） */
export const topicSource = (t: Topic): "curated" | "auto" => ((t as Partial<AutoTopic>).source === "auto" ? "auto" : "curated");

function seasonRecord(existing: ExistingPost[], autoTopics: AutoTopic[] | null, today: string): Pick<RunResult, "seasonDeferred" | "seasonDeferredTitles"> {
  const d = seasonDeferredTopics(existing, autoTopics ?? [], today);
  return { seasonDeferred: d.length, seasonDeferredTitles: d.slice(0, 5).map((x) => x.title) };
}

/**
 * 次に書くテーマ。
 * 1. 用意したテーマ（TOPICS）のうち未使用のものを、使った数の少ないカテゴリから（同じカテゴリが続かないように）。
 *    数えるのは用意したテーマで書いた記事だけ（10月までの80本は、カテゴリの偏りが大きいので数えない）。
 *    使った数が同じときと、同じカテゴリの中では、いまの季節のテーマを先に（季節が過ぎると来年まで書けないため）
 * 2. 使い切ったら、Claude が考えたテーマ（autoTopics）のうち未使用のものを、一覧に足した順（古いもの）から
 * exclude：今日すでに記事が検査で落ちたテーマと、この実行で試したテーマ（同じ日に同じテーマで書き直さない）。書けるテーマが無ければ null
 */
export function pickTopic(
  existing: ExistingPost[],
  autoTopics: AutoTopic[] = [],
  exclude: ReadonlySet<string> = new Set(),
  today: string = todayStr(),
): Topic | null {
  const usedSlugs = new Set(existing.map((p) => p.slug));
  // 季節が合わない題材は飛ばすだけ（外さない・失敗にしない）。季節が来たらまた選ばれ、順番も変わらない
  const available = TOPICS.filter((t) => !usedSlugs.has(t.slug) && !exclude.has(t.slug) && topicSelectable(t, today));

  if (available.length > 0) {
    const curated = new Map(TOPICS.map((t) => [t.slug, t.category]));
    const categoryCount: Record<string, number> = {};
    for (const p of existing) {
      const c = curated.get(p.slug);
      if (c) categoryCount[c] = (categoryCount[c] || 0) + 1;
    }
    const seasonal = (t: Topic) => (seasonOf(topicSeasonText(t)).months.length > 0 ? 0 : 1);
    available.sort((a, b) => (categoryCount[a.category] || 0) - (categoryCount[b.category] || 0) || seasonal(a) - seasonal(b));
    return available[0];
  }

  return unusedAutoTopics(existing, autoTopics).find((t) => !exclude.has(t.slug) && topicSelectable(t, today)) ?? null;
}

/**
 * 季節の見張り（lib/season-guard.ts）。題名＋タグの季節の語で判断する。
 * 季節が合わない（季節の 14 日前より前）題材は、選ばず・数えない。作った日と書く日がずれるので、題材の生成でも同じ語を見る
 */
export const topicSeasonText = (t: Pick<Topic, "title" | "tags">) => [t.title, ...t.tags].join(" ");
export const topicSelectable = (t: Pick<Topic, "title" | "tags">, today: string) => inSeason(seasonOf(topicSeasonText(t)).months, today);

/** いま季節が合わないので飛ばしている題材（未使用のもの。数と題名を実行の記録に残す） */
export function seasonDeferredTopics(existing: ExistingPost[], autoTopics: AutoTopic[], today: string = todayStr()): { slug: string; title: string; words: string[]; months: number[] }[] {
  const usedSlugs = new Set(existing.map((p) => p.slug));
  return [...TOPICS.filter((t) => !usedSlugs.has(t.slug)), ...unusedAutoTopics(existing, autoTopics)]
    .map((t) => ({ t, s: seasonOf(topicSeasonText(t)) }))
    .filter(({ s }) => !inSeason(s.months, today))
    .map(({ t, s }) => ({ slug: t.slug, title: t.title, words: s.words, months: s.months }));
}

/** まだ記事になっていない Claude のテーマ（検索意図の確認が済み・外していないものだけ。一覧に足した順。同じ時刻なら一覧の順） */
export function unusedAutoTopics(existing: ExistingPost[], autoTopics: AutoTopic[]): AutoTopic[] {
  const usedSlugs = new Set(existing.map((p) => p.slug));
  return autoTopics
    .map((t, i) => ({ t, i }))
    .filter(({ t }) => !usedSlugs.has(t.slug) && Boolean(t.reviewedAt) && !t.retired)
    .sort((a, b) => a.t.createdAt.localeCompare(b.t.createdAt) || a.i - b.i)
    .map(({ t }) => t);
}

/** まだ記事になっていない Claude のテーマのうち、検索意図の確認がまだのもの（毎朝の topics の回が確かめる） */
export function pendingAutoTopics(existing: ExistingPost[], autoTopics: AutoTopic[]): AutoTopic[] {
  const usedSlugs = new Set(existing.map((p) => p.slug));
  return autoTopics.filter((t) => !usedSlugs.has(t.slug) && !t.reviewedAt && !t.retired);
}

/** まだ記事になっていないテーマの数（用意したテーマ＋確認の済んだ Claude のテーマ）。毎朝の補充の判断に使う */
export function countUnusedTopics(existing: ExistingPost[], autoTopics: AutoTopic[], today: string = todayStr()): number {
  const usedSlugs = new Set(existing.map((p) => p.slug));
  // 今日選べるものだけ数える（季節が合わないものを数えると、補充が止まって投稿が止まる）
  return TOPICS.filter((t) => !usedSlugs.has(t.slug) && topicSelectable(t, today)).length + unusedAutoTopics(existing, autoTopics).filter((t) => topicSelectable(t, today)).length;
}

const DESCRIPTION_SCHEMA = {
  type: "object",
  properties: { description: { type: "string" } },
  required: ["description"],
  additionalProperties: false,
};

/**
 * 検索結果に出る説明文（meta description）。本文の要点を 80〜120 文字で書かせる。
 * 説明文の生成に失敗しても記事の投稿は止めない（最初の段落を文の区切りで切ったものを使う）
 */
async function generateDescription(client: Anthropic, topic: Topic, body: string, call: CallOptions, track: ClaudeTrack, log: (msg: string) => void): Promise<string> {
  try {
    return await requestDescription(client, topic, body, call, track, log);
  } catch (err) {
    console.warn("説明文の生成に失敗したため、本文の最初の段落を使います:", err);
    return fallbackDescription(body);
  }
}

/** 説明文の要求（いまの形と、安全網で使う前のモデルの形） */
export function descriptionRequest(topic: Topic, body: string): StepRequest {
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `次のブログ記事の、検索結果に表示する説明文（meta description）を書いてください。
- 日本語で80〜120文字、1〜2文
- 記事を読むと分かることを具体的に書く（「この記事では」で始めない）
- キーワード「${topic.tags.slice(0, 2).join("」「")}」を自然に含める
- 「必ず」「絶対」「最安」「No.1」など誇張した表現は使わない
- 金額・件数・公的な制度の名前・お客様の声・店の実績は書かない

タイトル: ${topic.title}

本文:
${body}`,
    },
  ];
  const format = { type: "json_schema" as const, schema: DESCRIPTION_SCHEMA };
  return {
    step: "description",
    next: { model: WRITER_MODEL, max_tokens: DESCRIPTION_MAX_TOKENS, messages, thinking: THINKING_OFF, output_config: { effort: WRITER_EFFORT, format } },
    stream: false,
    previous: { model: PREVIOUS_MODEL, max_tokens: PREVIOUS_DESCRIPTION_MAX_TOKENS, messages, output_config: { format } },
  };
}

async function requestDescription(client: Anthropic, topic: Topic, body: string, call: CallOptions, track: ClaudeTrack, log: (msg: string) => void): Promise<string> {
  const { message } = await callClaude(client, descriptionRequest(topic, body), call, track, log);
  if (message.stop_reason === "end_turn") {
    const description = (JSON.parse(textOf(message)) as { description: string }).description.trim();
    const problems = factProblems(description);
    if (description.length >= 50 && description.length <= 140 && problems.length === 0) return description;
    log(`説明文を使いません（${description.length} 文字${problems.length > 0 ? `・${problems.join("・")}` : ""}）。本文の最初の段落を使います`);
  } else {
    log(`説明文を最後まで受け取れませんでした（stop_reason: ${stopLabel(message)}）。本文の最初の段落を使います`);
  }
  return fallbackDescription(body);
}

/** 説明文を生成できなかったときの代わり: 最初の段落を文の区切りで切る（途中で切れた文を残さない） */
export function fallbackDescription(body: string): string {
  const first = body.split("\n").find((line) => line.trim() && !line.startsWith("#"))?.trim() ?? "";
  // Markdown のリンクと強調の記号は外す（説明文にはそのまま出てしまうため）
  const paragraph = first.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*/g, "");
  if (paragraph.length <= 120) return paragraph;
  const cut = paragraph.slice(0, 120);
  const end = Math.max(cut.lastIndexOf("。"), cut.lastIndexOf("！"), cut.lastIndexOf("？"));
  return end >= 40 ? cut.slice(0, end + 1) : `${cut}…`;
}

/** 日本時間の日付（YYYY-MM-DD） */
export function todayStr(now = new Date()): string {
  // JST (UTC+9)
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}

// ─── 記事生成 ─────────────────────────────────────────────────────────────────

/**
 * 本文を書いた結果。stopReason が end_turn 以外（max_tokens＝上限で途中で切れた・refusal＝断られた）の本文は公開しない。
 * stopCategory は断られたときの区分（stop_details.category）、model は書いたモデル（安全網で前のモデルに戻したときはそちら）
 */
export type Article = { body: string; stopReason: string | null; stopCategory?: string | null; outputTokens?: number; model?: string };

/** 本文でつないでよいページの一覧（テーマが指定したページを先に） */
function linkLines(topic: Topic): string {
  const line = (p: string) => `- ${INTERNAL_LINKS[p] ?? p}: ${SITE.url}${p}`;
  const first = (topic.links ?? []).filter((p) => p in INTERNAL_LINKS);
  const rest = Object.keys(INTERNAL_LINKS).filter((p) => !first.includes(p));
  return `${first.length > 0 ? `このテーマに合うページ（この中から1〜2本を使う）:\n${first.map(line).join("\n")}\n\nほかに使ってよいページ:\n` : ""}${rest.map(line).join("\n")}`;
}

/** 本文の要求（いまの形と、安全網で使う前のモデルの形） */
export function articleRequest(topic: Topic): StepRequest {
  const systemPrompt = `あなたは${SITE.area}を主な対応エリアとする「${SITE.name}」（${SITE.business}）のブログの執筆者です。畳・襖・障子と和室のことを、はじめて調べる人にもわかる言葉で書きます。

記事執筆のルール:
- 日本語で、2,000〜3,000文字の記事にする
- 構成は、導入（検索した人の困りごとにすぐ答える）→ 見出し（## と ###）で本文 → 最後の見出しは「まとめ」
- 読者の疑問に、確かめる順番・手順・判断の分かれ目を具体的に書く。1文は短くする
- 確かな一般の知識だけを書く。素材や環境で変わることは「場合があります」「目安です」「現地で確かめてから」と書き、言い切らない
- 不正確な断定をしない（畳の芯は「畳床（わら床・ボード床など）」で木製の枠ではない。畳表の素材は「い草・和紙・樹脂」など。関東間＝約176×88cm、中京間＝約182×91cm）
- 本文の途中か末尾に、下の一覧のページへの内部リンクを2〜3本、Markdown のリンクで自然に入れる。一覧に無い URL・外部のサイト・電話番号は書かない
- 店名に触れるときは「${SITE.name}」と書く。締めに、気になるときは相談できることを一言だけ自然に入れる（押し売りにしない）

書いてはいけないこと（1つでもあると公開できません）:
- 金額（「〜円」「〜万円」）と、費用の相場。費用に触れるときは、何で決まるか（枚数・素材・畳床の状態など）だけを書き、金額は料金ページへ案内する
- 店の実績・施工件数・満足度・創業年・経験年数・資格・保証。「先日〜のお宅で」「施工しました」「お客様から〜と」のような、実際に施工した話や、お客様の声のような書き方
- 補助金・助成金・法律・条例・ガイドラインなど公的な制度の名前と、統計・調査の数字、省庁や団体の名前
- 「最安」「格安」「激安」「地域一番」「日本一」「No.1」「業界最強」「絶対」「100%」「お約束します」「必ず直ります」のような、根拠のない断定や誇大な表現
- 病気やアレルギーが治る・防げるといった効果
- 「埼玉」。${SITE.name}以外の店名・会社名・商品名
- 地域に触れるときは、下の「地域情報」にあることだけ。ここに無い地名・施設名・数値は書かない（触れなくてもよい）
- 「本記事では」「この記事では」「このガイドでは」「いかがでしたか」のような決まり文句
- 英単語の不自然な混入、中国語の言い回し。英字は単位（cm など）のほかは使わない。専門用語は正しい漢字で書く（表替え＝おもてがえ、裏返し＝うらがえし）

出力の形:
- Markdown の本文だけを出力する。frontmatter・記事のタイトル（# の見出し）・前置き・後書きは出力しない
- 出力全体をコードブロックで囲まない

# 地域情報
${AREA_FACTS}

# つないでよいページ
${linkLines(topic)}`;

  const userPrompt = `次のテーマで記事を書いてください。

テーマ: ${topic.title}
カテゴリ: ${topic.category}
狙う検索語: ${topic.tags[0]}（関連する語: ${topic.tags.slice(1).join("・")}）${topic.searchIntent ? `\n検索する人が知りたいこと: ${topic.searchIntent}` : ""}${topic.points ? `\n\n書いてよい要点と注意（この範囲で書く。丸写しにせず、順番や理由を補って読みやすくする）:\n${topic.points}` : ""}

このテーマの答えに絞ってください（畳の張替えの一般的な説明や、費用の話に広げない）。
本文のみ出力してください（frontmatterは不要）。`;

  const messages: Anthropic.MessageParam[] = [{ role: "user", content: userPrompt }];
  return {
    step: "article",
    next: { model: WRITER_MODEL, max_tokens: ARTICLE_MAX_TOKENS, system: systemPrompt, messages, thinking: THINKING_OFF, output_config: { effort: WRITER_EFFORT } },
    stream: true,
    previous: { model: PREVIOUS_MODEL, max_tokens: PREVIOUS_ARTICLE_MAX_TOKENS, messages, system: systemPrompt },
  };
}

async function generatePost(client: Anthropic, topic: Topic, call: CallOptions, track: ClaudeTrack, log: (msg: string) => void): Promise<Article> {
  const { message, model } = await callClaude(client, articleRequest(topic), call, track, log);
  // 断られたときは本文が空のこともある。text の塊だけを集め（先頭が thinking の塊のこともある）、止まった理由と一緒に返す（検査は checkArticle）
  const body = textOf(message).trim();
  return { body, stopReason: message.stop_reason ?? null, stopCategory: stopCategory(message), outputTokens: message.usage?.output_tokens, model };
}

/**
 * 本文の検査。どれかに当たった記事は公開も下書きもしない（同じ実行の中で別のテーマで書き直す）。
 * - 最後まで書き終えていない：stop_reason が end_turn 以外（max_tokens＝上限で途中で切れた／refusal＝断られた など）
 * - 空・短すぎる・見出し（## ）が足りない・全体をコードブロックや前付けで囲んだ
 * - 事実と言葉の決まりに反する：lib/daily-post-check.ts の factProblems（10月までの生成スクリプトの品質チェックと、README の禁止表現）
 */
export function checkArticle(a: Article): string[] {
  const problems: string[] = [];
  if (a.stopReason === "max_tokens") problems.push(`本文が上限（${ARTICLE_MAX_TOKENS} トークン）で途中で切れました（stop_reason: max_tokens）`);
  else if (a.stopReason === "refusal") problems.push(`Claude が執筆を断りました（stop_reason: refusal・category: ${a.stopCategory ?? "なし"}）`);
  else if (a.stopReason !== "end_turn") problems.push(`本文を最後まで書き終えていません（stop_reason: ${a.stopReason}）`);
  if (!a.body) {
    problems.push("本文が空です");
    return problems;
  }
  if (a.body.length < MIN_ARTICLE_CHARS) problems.push(`本文が短すぎます（${a.body.length} 文字。${MIN_ARTICLE_CHARS} 文字以上）`);
  const h2 = (a.body.match(/^## /gm) ?? []).length;
  if (h2 < MIN_ARTICLE_H2) problems.push(`見出し（## ）が足りません（${h2} 個。${MIN_ARTICLE_H2} 個以上）`);
  const first = a.body.split("\n")[0].trim();
  if (first.startsWith("```") || first === "---") problems.push("本文の全体をコードブロックか前付けで囲んでいます");
  problems.push(...factProblems(a.body));
  return problems;
}

/** 保存する記事のファイル（前付けつき Markdown）。content/blog の記事と Vercel Blob の記事で同じ形 */
export function buildPostFile(topic: Topic, body: string, description: string, today: string): string {
  return matter.stringify(body, {
    title: topic.title,
    slug: topic.slug,
    description,
    date: today,
    category: topic.category,
    tags: topic.tags,
  });
}

// ─── 保存先と実行 ─────────────────────────────────────────────────────────────

export type LockResult = { ok: true; ref: string } | { ok: false; reason: string };

/** Claude が考えたテーマを足した結果（lib/daily-post-store.ts の addAutoTopics） */
export type AddTopicsResult = { added: AutoTopic[]; dropped: { topic: AutoTopic; reason: string }[]; pool: AutoTopic[] };

/** 最近、記事が検査で落ちたテーマ（テーマを考えるときに避ける） */
export type FailedTopic = { date: string; slug: string; title: string; problems: string[] };

/** 記事の保存先（Vercel Blob＝BlobStore／content/blog＝FileStore。lib/daily-post-store.ts） */
export interface PostStore {
  kind: "blob" | "file";
  /** その日（日本時間）の記事がすでにあれば ok: false。無ければ鍵を取る（同時に2つ動かさない） */
  acquireLock(today: string): Promise<LockResult>;
  /** 既存の記事（テーマの重複チェック用。content/blog と Blob） */
  listExisting(): Promise<ExistingPost[]>;
  /** 記事を保存する（上書きしない）。どの結果でも鍵を外す */
  save(ref: string, today: string, slug: string, file: string): Promise<{ slug: string; location: string }>;
  /** 鍵を外す（失敗したとき） */
  release(ref: string): Promise<void>;
  /** 今日すでに記事が検査で落ちたテーマ（slug）。同じ日に同じテーマで書き直さない（予備の回は別のテーマで書く） */
  failedTopicsToday(today: string): Promise<Set<string>>;
  /** 最近 days 日に記事が検査で落ちたテーマ */
  recentFailedTopics(days: number): Promise<FailedTopic[]>;
  /** Claude が考えたテーマの一覧（無ければ []。形の壊れた一覧は例外＝書き換えない） */
  readAutoTopics(): Promise<AutoTopic[]>;
  /**
   * Claude が考えたテーマを一覧に足す（一覧の鍵を取り、今の一覧を読み直して足す。今ある項目は消さない）。
   * conflict は読み直した一覧と重なる案の理由（重ならなければ null）
   */
  addAutoTopics(topics: AutoTopic[], conflict: (topic: AutoTopic, current: AutoTopic[]) => string | null): Promise<AddTopicsResult>;
  /** 一覧の項目に印を付ける（slug が同じ項目に fields を重ねる。一覧の鍵を持って読み直す。項目は消さない）。付けたあとの一覧 */
  updateAutoTopics(updates: { slug: string; fields: Partial<AutoTopic> }[]): Promise<AutoTopic[]>;
  /** テーマの補充の記録を残す（Blob は blog/runs/<日付>/<時刻>-topics-<結果>.json）。残した場所 */
  recordTopicsRun(result: TopicsRunResult): Promise<string | undefined>;
}

/** 検査に落ちた1本（公開も下書きもしない。実行の記録にだけ残す） */
export type FailedAttempt = {
  slug: string;
  title: string;
  source: "curated" | "auto";
  /** 落ちた理由 */
  problems: string[];
  stopReason: string | null;
  /** 断られたときの区分（stop_details.category） */
  stopCategory?: string | null;
  /** 書いたモデル */
  model?: string;
  chars: number;
  seconds: number;
  /** 落ちた記事の本文（実行の記録にだけ残す） */
  article: string;
};

export type RunResult = {
  status: "published" | "skipped" | "failed";
  /** 見送り・失敗の理由 */
  reason?: string;
  date: string;
  slug?: string;
  title?: string;
  category?: string;
  /** テーマの出どころ（用意したテーマ／Claude が考えたテーマ） */
  topicSource?: "curated" | "auto";
  /** 保存した場所（Blob の pathname か、content/blog のファイル） */
  location?: string;
  /** 本文の文字数 */
  chars?: number;
  /** 説明文の文字数 */
  descriptionChars?: number;
  /** 検査に落ちた試し（この実行で、公開した記事の前に落ちたもの・全部落ちたときはその全部） */
  failedAttempts?: FailedAttempt[];
  /** テーマが1つも残っていなかったため、この実行の中で補充したときの結果（記録は blog/runs/…-topics-…json。費用もそちら） */
  replenish?: { status: string; added: number; rejected: number; record?: string; reason?: string; costUsd?: number };
  /** 季節が合わないため今日は飛ばした未使用の題材の数と題名（最大5）。外していない・季節が来たら選ばれる */
  seasonDeferred?: number;
  seasonDeferredTitles?: string[];
  /** 本文・説明文を書くモデル */
  model: string;
  /** Claude の呼び出しごとのモデル・止まり方・トークン・費用（本文と説明文。その場の補充は replenish の記録） */
  apiCalls?: ApiCall[];
  /** apiCalls の合計のトークン */
  usage?: CallUsage;
  /** apiCalls の合計の費用の目安（米ドル） */
  costUsd?: number;
  /** 安全網で前のモデルに戻した段（いまのモデルへの要求が 400／404 で断られたときだけ） */
  modelFallback?: ModelFallback[];
  durationMs: number;
};

/**
 * 1日1本の記事を書いて保存する。
 * deadline（Date.now() の値）があれば、Claude の呼び出しをその時刻までに収める（Vercel の関数の上限のため）。
 * 記事が検査に落ちたら、別のテーマで書き直す（最大 MAX_TOPIC_ATTEMPTS テーマ。2本目からは
 * 「経過時間＋いちばん長かった1本×1.3＋60秒」が締め切りまでに収まるときだけ始める）。client は試験用
 */
export async function runDailyPost(opts: { store: PostStore; client?: Anthropic; deadline?: number; log?: (msg: string) => void }): Promise<RunResult> {
  const started = Date.now();
  const log = opts.log ?? ((msg: string) => console.log(msg));
  const today = todayStr();
  const base = { date: today, model: MODEL };
  const lock = await opts.store.acquireLock(today);
  if (!lock.ok) {
    log(`今日は書きません: ${lock.reason}`);
    return { ...base, status: "skipped", reason: lock.reason, durationMs: Date.now() - started };
  }

  let topic: Topic | null = null;
  let saving = false;
  const failedAttempts: FailedAttempt[] = [];
  let replenish: RunResult["replenish"];
  const track = newTrack(); // Claude の呼び出しごとのモデル・トークン・費用と、安全網の記録（実行の記録に残す）
  try {
    if (!opts.client && !process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY が設定されていません");
    }
    const client = opts.client ?? new Anthropic();
    const call = callOptionsUntil(opts.deadline);

    const existing = await opts.store.listExisting();
    log(`既存記事: ${existing.length}件`);
    const failedToday = await opts.store.failedTopicsToday(today);
    if (failedToday.size > 0) log(`今日すでに検査で落ちたテーマ（今日は使わない）: ${[...failedToday].join(", ")}`);
    // 最近落ちたテーマは後回し（ほかに書けるテーマがあるあいだは選ばない）
    const cooling = new Set((await opts.store.recentFailedTopics(FAILED_COOLDOWN_DAYS)).map((f) => f.slug));
    const tried = new Set<string>();
    let autoTopics: AutoTopic[] | null = null; // 用意したテーマを使い切ったときだけ読む
    let longestMs = 0;

    for (let n = 1; n <= MAX_TOPIC_ATTEMPTS; n++) {
      if (n > 1 && opts.deadline !== undefined) {
        const elapsed = Date.now() - started;
        if (elapsed + 1.3 * longestMs + 60_000 >= opts.deadline - started) {
          log(`残り時間が足りないため、${n} 本目のテーマは試しません`);
          break;
        }
      }
      const exclude = new Set([...failedToday, ...tried]);
      const later = new Set([...exclude, ...cooling]);
      topic = pickTopic(existing, [], later, today);
      if (!topic) {
        // 一覧を読めなくても止めない（その場の補充に進む。補充は一覧を鍵つきで読み直してから足すので、今ある項目は消えない）
        autoTopics ??= await opts.store.readAutoTopics().catch((e) => {
          log(`Claude が考えたテーマの一覧を読めませんでした: ${e instanceof Error ? e.message : String(e)}`);
          return [] as AutoTopic[];
        });
        topic = pickTopic(existing, autoTopics, later, today) ?? pickTopic(existing, autoTopics, exclude, today);
      }
      if (!topic && !replenish) {
        // 用意したテーマも Claude のテーマも残っていない（ふだんは毎朝の topics の回が補充している）→ その場で1回だけ補充する
        // （案を出す1回＋既存のページとの重なりを確かめる1回。確かめて通ったテーマだけ使う）
        const { replenishTopics } = await import("./daily-post-topics");
        const r = await replenishTopics({ store: opts.store, client, call, existing, pool: autoTopics ?? [], trigger: "inline", log });
        replenish = { status: r.result.status, added: r.result.added.length, rejected: r.result.rejected.length, record: r.result.record, reason: r.result.reason, costUsd: r.result.costUsd };
        autoTopics = r.pool;
        topic = pickTopic(existing, autoTopics, exclude, today);
      }
      if (!topic) {
        if (failedAttempts.length === 0) {
          throw new Error(`書けるテーマがありません（用意したテーマも Claude が考えたテーマも残っておらず、その場の補充も ${replenish?.status ?? "—"}：${replenish?.reason ?? ""}）`);
        }
        log("ほかに試せるテーマがありません");
        break;
      }
      tried.add(topic.slug);
      const source = topicSource(topic);
      log(`生成トピック（${n}/${MAX_TOPIC_ATTEMPTS}・${source === "auto" ? "Claude が考えたテーマ" : "用意したテーマ"}）: ${topic.title} (${topic.slug})`);

      log("Claude API で記事を生成中...");
      const t0 = Date.now();
      const article = await generatePost(client, topic, call, track, log);
      const problems = checkArticle(article);
      if (problems.length > 0) {
        const ms = Date.now() - t0;
        longestMs = Math.max(longestMs, ms);
        failedAttempts.push({
          slug: topic.slug,
          title: topic.title,
          source,
          problems,
          stopReason: article.stopReason,
          ...(article.stopCategory ? { stopCategory: article.stopCategory } : {}),
          model: article.model,
          chars: article.body.length,
          seconds: Math.round(ms / 100) / 10,
          article: article.body,
        });
        log(`記事が検査に落ちました（公開も下書きもしません）: ${problems.join("・")}`);
        continue;
      }
      log(`生成完了: ${article.body.length}文字`);

      const description = await generateDescription(client, topic, article.body, call, track, log);
      log(`説明文: ${description}`);

      saving = true; // ここから先の失敗では、save が自分で鍵を外す（外したあとの鍵を二重に消さない）
      const saved = await opts.store.save(lock.ref, today, topic.slug, buildPostFile(topic, article.body, description, today));
      log(`✓ 記事を保存しました: ${saved.location}`);
      return {
        ...base,
        model: article.model ?? MODEL, // 安全網で前のモデルに戻して書いたときは、そちら
        status: "published",
        slug: saved.slug,
        title: topic.title,
        category: topic.category,
        topicSource: source,
        location: saved.location,
        chars: article.body.length,
        descriptionChars: description.length,
        ...(failedAttempts.length > 0 ? { failedAttempts } : {}),
        ...(replenish ? { replenish } : {}),
        ...seasonRecord(existing, autoTopics, today),
        ...trackSummary(track),
        durationMs: Date.now() - started,
      };
    }

    // どのテーマの記事も検査に落ちた：公開も下書きもしない（落ちた記事と理由は実行の記録に残る。予備の回は別のテーマで書く）
    await opts.store.release(lock.ref);
    const last = failedAttempts[failedAttempts.length - 1];
    return {
      ...base,
      status: "failed",
      reason: `記事が検査に落ちました（${failedAttempts.length} 本。公開も下書きもしていません）：${failedAttempts
        .map((a) => `${a.slug}＝${a.problems.join("・")}`)
        .join(" ／ ")}`.slice(0, 500),
      slug: last?.slug,
      title: last?.title,
      failedAttempts,
      ...(replenish ? { replenish } : {}),
      ...seasonRecord(existing, autoTopics, today),
      ...trackSummary(track),
      durationMs: Date.now() - started,
    };
  } catch (err) {
    if (!saving) await opts.store.release(lock.ref);
    console.error("エラー:", err);
    return {
      ...base,
      status: "failed",
      reason: (err instanceof Error ? err.message : String(err)).slice(0, 500),
      slug: topic?.slug,
      title: topic?.title,
      category: topic?.category,
      ...(failedAttempts.length > 0 ? { failedAttempts } : {}),
      ...(replenish ? { replenish } : {}),
      ...trackSummary(track),
      durationMs: Date.now() - started,
    };
  }
}
