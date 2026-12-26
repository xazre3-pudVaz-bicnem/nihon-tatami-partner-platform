/**
 * 毎日の自動投稿の試験で使う偽物（scripts/test-daily-post-blob.ts・scripts/test-daily-post-topics.ts・
 * scripts/test-daily-post-models.ts）。外部に何も送らない。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Anthropic, { APIError } from "@anthropic-ai/sdk";
import matter from "gray-matter";
import { parsePostFile, type BlogPost } from "../lib/blog";

const PARA = "畳と和室の手入れについて、確かめる順番と手順を説明します。".repeat(20);
/** 偽の本文（本文の検査を通る長さ：1,500 文字以上・見出し 2 個以上） */
export const ARTICLE = `# 試験の記事\n\n${PARA}\n\n## 見出し一\n\n${PARA}\n\n## 見出し二\n\n${PARA}\n`;
export const DESCRIPTION = "試験の説明文です。畳と和室の手入れで確かめたい手順と、つまずきやすい所を、順番にまとめて説明しています。";

/** 偽の返事（stop_reason で「途中で切れた」「断られた」を作る。断りの区分は stop_details） */
export type FakeReply = {
  text: string;
  stop_reason: string;
  stop_details?: { type: "refusal"; category: string | null; explanation: string | null };
};

/** 要求の種類（output_config.format の形で見分ける） */
export type FakeKind = "topics" | "review" | "description" | "article";

type Params = {
  model: string;
  max_tokens: number;
  messages: { role: string; content: string }[];
  output_config?: { format?: { schema?: { properties?: Record<string, unknown> } } };
  [key: string]: unknown;
};

/** 届いた要求（送り方・種類・中身・呼び出しの設定） */
export type FakeRequest = {
  method: "create" | "stream";
  kind: FakeKind;
  params: Params;
  options?: { timeout?: number; maxRetries?: number; signal?: AbortSignal };
};

/** 要求ごとの差し替え：例外を投げる（error）か、この返事を返す（reply）。undefined ならふだんの偽の返事 */
export type FakeOverride = { error: Error } | { reply: FakeReply } | undefined;

/** 本物の SDK と同じ API のエラー（status と、API が返すエラーの本文の形。安全網の試験） */
export function apiError(status: number, type: string, message = `偽の ${type}`): Error {
  return APIError.generate(status, { type: "error", error: { type, message } }, undefined, new Headers());
}

/** 種類ごとの偽のトークン数 */
const FAKE_USAGE: Record<FakeKind, { input_tokens: number; output_tokens: number }> = {
  topics: { input_tokens: 1000, output_tokens: 500 },
  review: { input_tokens: 2000, output_tokens: 300 },
  description: { input_tokens: 10, output_tokens: 10 },
  article: { input_tokens: 500, output_tokens: 3000 },
};

/**
 * 偽の Claude。要求の形で答えを分ける：テーマ案（JSON の topics）・重なりの確認（JSON の verdicts）・説明文（JSON の description）・
 * 本文（Markdown）。messages.create と messages.stream(...).finalMessage() の両方に答える。
 * - fail：どの要求も例外／topicsFail：テーマ案の要求だけ例外／reviewFail：重なりの確認だけ例外
 * - articles：本文の返事の順番（空なら ARTICLE・end_turn）
 * - candidates(n)：n 回目のテーマ案の要求に返す案
 * - sameIntent：重なりの確認で same と答える slug（ほかは different）／omitVerdict：確認の返事に入れない slug
 * - requests：届いた要求の順番（送り方・中身・設定）／override：要求ごとに例外か返事を差し替える
 * - thinkingFirst：返事の先頭に thinking の塊を付ける（adaptive thinking の答えの形）
 */
export function fakeClient() {
  const state = {
    fail: false,
    topicsFail: false,
    reviewFail: false,
    calls: 0,
    articleCalls: 0,
    topicCalls: 0,
    reviewCalls: 0,
    articles: [] as FakeReply[],
    candidates: (() => []) as (n: number) => unknown[],
    sameIntent: new Set<string>(),
    omitVerdict: new Set<string>(),
    /** 本文の要求の max_tokens */
    articleMaxTokens: [] as number[],
    /** テーマ案の要求のプロンプト */
    topicPrompts: [] as string[],
    /** 重なりの確認のプロンプトと、確かめさせたテーマの slug（プロンプトの「- [slug]」の行） */
    reviewPrompts: [] as string[],
    reviewedSlugs: [] as string[][],
    requests: [] as FakeRequest[],
    override: undefined as ((req: FakeRequest) => FakeOverride) | undefined,
    thinkingFirst: false,
  };
  const kindOf = (params: Params): FakeKind => {
    const props = params.output_config?.format?.schema?.properties ?? {};
    if ("topics" in props) return "topics";
    if ("verdicts" in props) return "review";
    if ("description" in props) return "description";
    return "article";
  };
  /** 本物の Message と同じ項目の返事 */
  const message = (req: FakeRequest, reply: FakeReply) => ({
    id: "msg_fake",
    type: "message",
    role: "assistant",
    model: req.params.model,
    content: [
      ...(state.thinkingFirst ? [{ type: "thinking", thinking: "（偽の考える段階）", signature: "fake-signature" }] : []),
      ...(reply.text ? [{ type: "text", text: reply.text }] : []),
    ],
    stop_reason: reply.stop_reason,
    stop_sequence: null,
    ...(reply.stop_details ? { stop_details: reply.stop_details } : {}),
    usage: { ...FAKE_USAGE[req.kind], cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
  });
  async function respond(method: FakeRequest["method"], params: Params, options?: FakeRequest["options"]) {
    state.calls++;
    const req: FakeRequest = { method, kind: kindOf(params), params, options };
    state.requests.push(req);
    await new Promise((r) => setTimeout(r, 5));
    if (state.fail) throw new Error("偽の API の失敗");
    const prompt = params.messages[0].content;
    if (req.kind === "topics") {
      state.topicCalls++;
      state.topicPrompts.push(prompt);
      if (state.topicsFail) throw new Error("偽のテーマ生成の失敗");
    } else if (req.kind === "review") {
      state.reviewCalls++;
      state.reviewPrompts.push(prompt);
      if (state.reviewFail) throw new Error("偽の重なりの確認の失敗");
    } else if (req.kind === "article") {
      state.articleCalls++;
      state.articleMaxTokens.push(params.max_tokens);
    }
    const o = state.override?.(req);
    if (o && "error" in o) throw o.error;
    if (o && "reply" in o) return message(req, o.reply);
    switch (req.kind) {
      case "topics":
        return message(req, { text: JSON.stringify({ topics: state.candidates(state.topicCalls) }), stop_reason: "end_turn" });
      case "review": {
        const slugs = [...prompt.matchAll(/^- \[([a-z0-9-]+)\] /gm)].map((m) => m[1]);
        state.reviewedSlugs.push(slugs);
        const verdicts = slugs
          .filter((slug) => !state.omitVerdict.has(slug))
          .map((slug) =>
            state.sameIntent.has(slug)
              ? { slug, reason: "試験：既存の記事と同じ問いに答える", sameAs: "試験の既存の記事", verdict: "same" }
              : { slug, reason: "試験：答える問いが違う", sameAs: "", verdict: "different" },
          );
        return message(req, { text: JSON.stringify({ verdicts }), stop_reason: "end_turn" });
      }
      case "description":
        return message(req, { text: JSON.stringify({ description: DESCRIPTION }), stop_reason: "end_turn" });
      default:
        return message(req, state.articles.shift() ?? { text: ARTICLE, stop_reason: "end_turn" });
    }
  }
  const client = {
    messages: {
      create: (params: Params, options?: FakeRequest["options"]) => respond("create", params, options),
      /** 本物と同じく messages.stream(...).finalMessage() で答えを受け取る（要求は finalMessage を呼んだときに送る） */
      stream: (params: Params, options?: FakeRequest["options"]) => ({ finalMessage: () => respond("stream", params, options) }),
    },
  };
  return { state, client: client as unknown as Anthropic };
}

/** 試験用の content/blog（実際の記事に頼らない） */
export function makeContentDir(posts: { slug: string; title: string; category: string }[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tatami-daily-"));
  const dir = path.join(root, "blog");
  fs.mkdirSync(dir);
  posts.forEach((p, i) => {
    const date = `2026-01-${String((i % 28) + 1).padStart(2, "0")}`;
    fs.writeFileSync(path.join(dir, `${date}-${p.slug}.md`), matter.stringify("本文\n", { title: p.title, slug: p.slug, description: "説明", date, category: p.category, tags: ["a"] }));
  });
  return { dir, root };
}

/** 試験用のフォルダの記事を、サイトと同じ読み方で読む（BlobStore の localPosts に渡す） */
export const localPostsIn = (dir: string) => (): BlogPost[] =>
  fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parsePostFile(fs.readFileSync(path.join(dir, f), "utf8"), f.replace(/\.md$/, "").slice(11), f.slice(0, 10)));
