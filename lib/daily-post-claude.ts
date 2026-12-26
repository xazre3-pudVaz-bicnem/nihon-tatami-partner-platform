/**
 * 毎日の記事とテーマの補充で Claude を呼ぶところ。要求の形は、同じ運営者のほかのサイト（cypress）で動いている形のまま（変えない）。
 *
 * 役割ごとのモデル
 *   本文・説明文（書く）……… claude-sonnet-5-5。考える段階なし（thinking: between_tools）・effort high
 *   重なりの確認（確かめる）… claude-sonnet-5-5。同じ形（考える段階なし・effort high）
 *   テーマ案（考える）……… claude-haiku-5-5。adaptive thinking・effort high・ストリーミング・max_tokens 64,000
 * max_tokens が 16,000 を超える要求はストリーミングで送る。
 *
 * 安全網：上のモデルへの要求が HTTP 400（invalid_request_error）か 404（not_found_error）で断られたら、その段だけ前の世代のモデル
 *   （claude-sonnet-4-6）と、その世代の要求の形（previous）で1回だけやり直し、実行の記録の modelFallback に
 *   { step, from, to, status, message } を残す。
 *   429・5xx・時間切れ（SDK の再試行に任せる）、断り（stop_reason: refusal）、本文の検査の不合格ではやり直さない。
 * 答えは content の type で読む（text の塊をつなぐ。先頭が thinking の塊のこともある）。end_turn 以外の答えは呼び出し側で失敗にする。
 * プロンプトのキャッシュは使わない：1回の実行で同じ前置きを同じモデルに2回以上送ることがふだんは無い（本文・説明文・テーマ案・確認は
 *   それぞれ1回で、どれも中身が違う）。
 */
import type Anthropic from "@anthropic-ai/sdk";

/** 本文・説明文を書くモデル */
export const WRITER_MODEL = "claude-sonnet-5-5";
/** テーマ案と既存のページの重なりを確かめるモデル */
export const REVIEW_MODEL = "claude-sonnet-5-5";
/** テーマ案を考えるモデル */
export const TOPICS_MODEL = "claude-haiku-5-5";
/** 前の世代のモデル（安全網で戻す先） */
export const PREVIOUS_MODEL = "claude-sonnet-4-6";

/**
 * 考える段階を付けない。Sonnet 5.5 では {type: "disabled"} が 400 になるので between_tools を送る
 * （effort は high 以下だけ・thinking にほかの項目を入れない）。SDK の型に無い値なので型を外して渡す
 */
export const THINKING_OFF = { type: "between_tools" } as unknown as Anthropic.ThinkingConfigParam;

export type Step = "article" | "description" | "topics" | "review";

type Params = Anthropic.MessageCreateParamsNonStreaming;

/** 1つの段の要求：ふだんの形（next）と、前の世代のモデルの形（previous。安全網のときだけ送る） */
export type StepRequest = {
  step: Step;
  next: Params;
  /** next をストリーミングで送る（max_tokens が 16,000 を超えるとき） */
  stream: boolean;
  /** 前の世代のモデルへの要求（ストリーミングしない） */
  previous: Params;
  /** この段の1回の上限と、この段のあとに残しておく時間 */
  limits?: CallLimits;
};

// ─── 時間 ─────────────────────────────────────────────────────────────────────

/** 1回の呼び出しの上限の既定（本文・説明文・確認。関数の上限 800 秒の中に収める。route.ts が締め切りを渡す） */
export const CALL_TIMEOUT_MS = 180_000;

/** maxMs：この呼び出しの上限／reserveMs：このあとの段のために残す時間／minMs：これより短い時間しか無ければ始めない */
export type CallLimits = { maxMs?: number; reserveMs?: number; minMs?: number };

/** Claude の呼び出しの設定（締め切りがあれば、残り時間に収める。足りなければ呼ばない） */
export type CallOptions = (limits?: CallLimits) => { timeout: number; maxRetries: number; signal: AbortSignal } | undefined;

/**
 * 締め切り（Date.now() の値）までに収める呼び出しの設定。timeout は応答の頭が届くまでしか効かないので（SDK）、ストリーミングでも
 * 全体が止まるように signal も付ける
 */
export function callOptionsUntil(deadline?: number): CallOptions {
  return (limits = {}) => {
    if (deadline === undefined) return undefined; // 手で動かす予備の方式：SDK の既定のまま
    const left = deadline - Date.now() - (limits.reserveMs ?? 0);
    if (left < (limits.minMs ?? 20_000)) throw new Error("時間切れ：関数の上限に近いため、Claude の呼び出しを始めませんでした");
    const timeout = Math.min(limits.maxMs ?? CALL_TIMEOUT_MS, left);
    return { timeout, maxRetries: 1, signal: AbortSignal.timeout(timeout) };
  };
}

// ─── 記録と費用 ───────────────────────────────────────────────────────────────

export type CallUsage = {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number;
  cache_read_input_tokens: number;
};

/** 呼び出し1回の記録（実行の記録の apiCalls） */
export type ApiCall = {
  step: Step;
  model: string;
  stream: boolean;
  stop_reason: string | null;
  /** 断られたときの区分（stop_details.category） */
  stop_category?: string | null;
  usage: CallUsage;
  /** 費用の目安（米ドル） */
  costUsd: number;
  seconds: number;
};

/** 安全網で前の世代のモデルに戻した記録 */
export type ModelFallback = { step: Step; from: string; to: string; status: number; message: string };

/** 1回の実行の中の呼び出し（費用・安全網） */
export type ClaudeTrack = { calls: ApiCall[]; fallbacks: ModelFallback[] };
export const newTrack = (): ClaudeTrack => ({ calls: [], fallbacks: [] });

type Price = { input: number; output: number; cacheWrite: number; cacheRead: number };
/** 100 万トークンあたりの料金（米ドル。キャッシュの書き込みは 5 分のもの） */
const PRICES: Record<string, Price> = {
  "claude-sonnet-5-5": { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 },
  "claude-sonnet-4-6": { input: 3, output: 15, cacheWrite: 3.75, cacheRead: 0.3 },
};
/** claude-haiku-5-5 はプロンプトが 10 万トークンを超えると、こちらの料金 */
const HAIKU_LONG: Price = { input: 0.5, output: 2.5, cacheWrite: 0.625, cacheRead: 0.05 };

export function costOf(model: string, u: CallUsage): number {
  const prompt = u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens;
  const p = model === TOPICS_MODEL && prompt > 100_000 ? HAIKU_LONG : PRICES[model];
  if (!p) return 0;
  const usd = (u.input_tokens * p.input + u.output_tokens * p.output + u.cache_creation_input_tokens * p.cacheWrite + u.cache_read_input_tokens * p.cacheRead) / 1e6;
  return Math.round(usd * 100_000) / 100_000;
}

export const emptyUsage = (): CallUsage => ({ input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 });

/** 実行の記録に足す形（呼び出しごと・合計のトークン・費用。安全網が働いたときだけ modelFallback） */
export function trackSummary(track: ClaudeTrack): { apiCalls: ApiCall[]; usage: CallUsage; costUsd: number; modelFallback?: ModelFallback[] } {
  const usage = emptyUsage();
  let cost = 0;
  for (const c of track.calls) {
    usage.input_tokens += c.usage.input_tokens;
    usage.output_tokens += c.usage.output_tokens;
    usage.cache_creation_input_tokens += c.usage.cache_creation_input_tokens;
    usage.cache_read_input_tokens += c.usage.cache_read_input_tokens;
    cost += c.costUsd;
  }
  return {
    apiCalls: track.calls,
    usage,
    costUsd: Math.round(cost * 100_000) / 100_000,
    ...(track.fallbacks.length > 0 ? { modelFallback: track.fallbacks } : {}),
  };
}

// ─── 答えの読み方 ─────────────────────────────────────────────────────────────

/** 答えの文（text の塊を順につなぐ。thinking の塊は読まない） */
export const textOf = (m: Anthropic.Message): string => m.content.map((b) => (b.type === "text" ? b.text : "")).join("");

/** 断られたときの区分（stop_details.category。無ければ null） */
export const stopCategory = (m: Anthropic.Message): string | null =>
  (m as { stop_details?: { category?: string | null } | null }).stop_details?.category ?? null;

/** 記録・理由に書く止まり方（refusal は区分も） */
export const stopLabel = (m: Anthropic.Message): string =>
  m.stop_reason === "refusal" ? `refusal・category: ${stopCategory(m) ?? "なし"}` : String(m.stop_reason);

// ─── 呼び出し ─────────────────────────────────────────────────────────────────

/**
 * 安全網の対象：要求の形かモデル名が断られた（HTTP 400 invalid_request_error／404 not_found_error）。
 * 429・5xx・時間切れ・接続の失敗・ストリームの途中のエラー（status が無い）は対象外
 */
export function rejectedRequest(e: unknown): { status: number; message: string } | null {
  if (!e || typeof e !== "object") return null;
  const err = e as { status?: unknown; type?: unknown; message?: unknown; error?: { error?: { type?: unknown; message?: unknown } } | null };
  const type = err.type ?? err.error?.error?.type;
  const hit = (err.status === 400 && type === "invalid_request_error") || (err.status === 404 && type === "not_found_error");
  if (!hit) return null;
  return { status: err.status as number, message: String(err.error?.error?.message ?? err.message ?? "").slice(0, 300) };
}

async function send(client: Anthropic, step: Step, params: Params, stream: boolean, call: CallOptions, limits: CallLimits | undefined, track: ClaudeTrack) {
  const options = call(limits);
  const t0 = Date.now();
  const message = stream ? await client.messages.stream(params, options).finalMessage() : await client.messages.create(params, options);
  const u = message.usage;
  const usage: CallUsage = {
    input_tokens: u?.input_tokens ?? 0,
    output_tokens: u?.output_tokens ?? 0,
    cache_creation_input_tokens: u?.cache_creation_input_tokens ?? 0,
    cache_read_input_tokens: u?.cache_read_input_tokens ?? 0,
  };
  const category = stopCategory(message);
  track.calls.push({
    step,
    model: params.model,
    stream,
    stop_reason: message.stop_reason ?? null,
    ...(category ? { stop_category: category } : {}),
    usage,
    costUsd: costOf(params.model, usage),
    seconds: Math.round((Date.now() - t0) / 100) / 10,
  });
  return message;
}

/**
 * 1つの段を呼ぶ。ふだんの形（next）が 400 invalid_request_error か 404 not_found_error で断られたら、前の世代の形（previous）で
 * 1回だけやり直す（track.fallbacks に残す）。答えの中身（stop_reason・検査）は呼び出し側で確かめる
 */
export async function callClaude(
  client: Anthropic,
  req: StepRequest,
  call: CallOptions,
  track: ClaudeTrack,
  log?: (msg: string) => void,
): Promise<{ message: Anthropic.Message; model: string }> {
  try {
    return { message: await send(client, req.step, req.next, req.stream, call, req.limits, track), model: req.next.model };
  } catch (e) {
    const rejected = rejectedRequest(e);
    if (!rejected) throw e;
    track.fallbacks.push({ step: req.step, from: req.next.model, to: req.previous.model, status: rejected.status, message: rejected.message });
    log?.(`${req.next.model} への要求が断られたため（${rejected.status}：${rejected.message}）、${req.previous.model} でやり直します（${req.step}）`);
    return { message: await send(client, req.step, req.previous, false, call, req.limits, track), model: req.previous.model };
  }
}
