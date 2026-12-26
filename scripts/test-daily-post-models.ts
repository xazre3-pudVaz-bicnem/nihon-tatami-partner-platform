/**
 * Claude のモデルと要求の形の試験（lib/daily-post-claude.ts。要求の形は、同じ運営者のほかのサイトで動いている形のまま）。
 *   npx tsx scripts/test-daily-post-models.ts
 * 外部に何も送らない（Claude は scripts/daily-post-test-helpers.ts の偽物、Blob はメモリーの中）。
 * 確かめること：
 *   1. 要求の形：本文（claude-sonnet-5-5・考える段階なし＝between_tools・effort high・max_tokens 21,000・ストリーミング）、
 *      説明文（claude-sonnet-5-5・between_tools・effort high・16,000・ストリーミングしない）、テーマ案（claude-haiku-5-5・adaptive・
 *      effort high・64,000・ストリーミング・fallbacks なし）、重なりの確認（claude-sonnet-5-5・between_tools・effort high・21,000・
 *      ストリーミング）。temperature・top_p・top_k・budget_tokens・答えの書き出し（prefill）・tool_choice・キャッシュの印を送らない。
 *      呼び出しごとに時間の上限（timeout と signal）
 *   2. 先頭が thinking の塊の答えも、text の塊を読む
 *   3. max_tokens（上限で切れた）・refusal（断られた）は失敗にし、何も公開しない（断りの区分 stop_details.category を残す）。
 *      テーマ案が上限で切れたら、案の数を半分にして1回だけ頼み直す
 *   4. 安全網：新しいモデルへの要求が 400 invalid_request_error・404 not_found_error で断られたら、その段だけ 前のモデルと
 *      前の要求の形で1回だけやり直し、実行の記録に modelFallback を残す。429・5xx・断り・上限で切れた答えではやり直さない
 *   5. 呼び出しごとのモデル・トークン・費用の目安を実行の記録に残す
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { APIUserAbortError } from "@anthropic-ai/sdk";
import matter from "gray-matter";
import { POSTS_PREFIX, TOPICS_AUTO_PATH, jstTime, memoryBlobOps, runPath } from "../lib/blog-blob";
import { ARTICLE_MAX_TOKENS, TOPICS, articleRequest, descriptionRequest, fallbackDescription, runDailyPost, todayStr } from "../lib/daily-post";
import { PREVIOUS_MODEL, REVIEW_MODEL, TOPICS_MODEL, WRITER_MODEL, costOf, emptyUsage, rejectedRequest } from "../lib/daily-post-claude";
import { BlobStore } from "../lib/daily-post-store";
import { CANDIDATES_PER_CALL, REVIEW_MAX_TOKENS, TOPICS_MAX_TOKENS, buildTopicContext, reviewRequest, runTopicsSlot, topicsRequest } from "../lib/daily-post-topics";
import { ARTICLE, DESCRIPTION, apiError, fakeClient, localPostsIn, makeContentDir, type FakeReply, type FakeRequest } from "./daily-post-test-helpers";

/** 検査を通る案（scripts/test-daily-post-topics.ts の GOOD から3つ） */
const GOOD = [
  { title: "畳の下に新聞紙を敷くのはなぜ？｜昔の習慣と今の住まいでの考え方", slug: "test-newspaper-under-tatami", category: "畳の基礎知識", keyword: "畳の下 新聞紙", tags: ["畳の下", "新聞紙", "昔の習慣"], searchIntent: "畳を上げたら新聞紙が出てきたので、敷く意味を知りたい", factsUsed: ["readers", "categories"] },
  { title: "鴨居と敷居と長押の名前｜電話で和室の場所を伝えるときの言い方", slug: "test-room-part-names", category: "和室リフォーム", keyword: "鴨居 敷居 違い", tags: ["鴨居", "敷居", "長押"], searchIntent: "和室の部分の名前を知って、場所を正しく伝えたい", factsUsed: ["readers"] },
  { title: "襖の上から壁紙を貼れる？｜はがすときに困らない下準備の考え方", slug: "test-wallpaper-over-fusuma", category: "襖・障子", keyword: "襖 壁紙 貼る", tags: ["襖のアレンジ", "壁紙", "下準備"], searchIntent: "襖に壁紙を貼って模様替えしたいが、元に戻せるか知りたい", factsUsed: ["services"] },
  { title: "庫裏の広間を貸し出すとき｜座卓の動かし方を決めておく張り紙の例", slug: "test-hall-rental-notice", category: "法人・施設向け", keyword: "庫裏 広間 貸し出し", tags: ["庫裏", "広間", "座卓の移動"], searchIntent: "広間を貸し出すときに、畳を傷めない使い方を伝えたい", factsUsed: ["readers"] },
  { title: "退去の立ち会いで和室を見る順番｜その場で書き残しておきたい所", slug: "test-move-out-check-order", category: "賃貸・原状回復", keyword: "退去立ち会い 和室", tags: ["退去立ち会い", "和室の確認", "記録の残し方"], searchIntent: "退去の立ち会いで和室のどこを見ればよいか知りたい", factsUsed: ["readers"] },
  { title: "座椅子の滑り止めが畳に貼りついたら｜はがし方と次に敷く物の選び方", slug: "test-floor-chair-sticking", category: "畳のお手入れ", keyword: "座椅子 滑り止め 畳", tags: ["座椅子", "滑り止め", "貼りつき"], searchIntent: "座椅子の裏が畳に貼りついたときのはがし方を知りたい", factsUsed: ["company"] },
];

const ALL_USED = TOPICS.map((t) => ({ slug: t.slug, title: t.title, category: t.category }));

/** 断られた答え（区分つき） */
const REFUSED: FakeReply = { text: "", stop_reason: "refusal", stop_details: { type: "refusal", category: "cyber", explanation: null } };

/** どの要求にも送ってはいけない項目 */
const FORBIDDEN = ["temperature", "top_p", "top_k", "stop_sequences", "tool_choice", "tools", "fallbacks"];

function hygiene(q: FakeRequest) {
  for (const k of FORBIDDEN) assert.ok(!(k in q.params), `${q.kind}：${k} を送らない`);
  const thinking = q.params.thinking as Record<string, unknown> | undefined;
  assert.ok(!thinking || !("budget_tokens" in thinking), `${q.kind}：budget_tokens を送らない`);
  if (q.params.model === "claude-sonnet-5-5") assert.notEqual(thinking?.type, "disabled", "Sonnet 5.5 に disabled を送らない（400）");
  assert.ok(q.params.messages.length > 0 && q.params.messages.every((m) => m.role === "user"), `${q.kind}：答えの書き出し（assistant の prefill）を送らない`);
  assert.ok(!JSON.stringify(q.params).includes("cache_control"), `${q.kind}：キャッシュの印を付けない`);
}

/** 例外の試験で出るログ（console.error・console.warn）を黙らせる */
async function quietly<T>(f: () => Promise<T>): Promise<T> {
  const { error, warn } = console;
  console.error = () => {};
  console.warn = () => {};
  try {
    return await f();
  } finally {
    console.error = error;
    console.warn = warn;
  }
}

async function main() {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  delete process.env.ANTHROPIC_API_KEY;
  const today = todayStr();
  const results: string[] = [];
  const ok = (name: string) => results.push(`✓ ${name}`);
  const roots: string[] = [];
  const content = (posts: typeof ALL_USED) => {
    const c = makeContentDir(posts);
    roots.push(c.root);
    return c;
  };
  const allUsed = content(ALL_USED); // 用意したテーマを使い切った → テーマの補充で Claude を呼ぶ
  const fewUsed = content(ALL_USED.slice(0, 3)); // 用意したテーマが残っている → 記事の回は本文と説明文だけ
  const quiet = () => {};

  /** 1つの Blob と偽の Claude で動かす道具 */
  function setup(dirs: { dir: string }) {
    const ops = memoryBlobOps();
    const fake = fakeClient();
    const store = () => new BlobStore(ops, localPostsIn(dirs.dir));
    const todays = () => [...ops.files.keys()].filter((p) => p.startsWith(`${POSTS_PREFIX}${today}/`));
    /** 記事・実行の記録・テーマの状態のほかに置いたもの（下書きなど） */
    const others = () => [...ops.files.keys()].filter((p) => !/^blog\/(posts|runs|state)\//.test(p));
    const readJson = (p: string) => JSON.parse(ops.files.get(p)!.body) as Record<string, unknown>;
    /** 記事の回（route.ts と同じ形で実行の記録も残す） */
    const post = async () => {
      const r = await quietly(() => runDailyPost({ store: store(), client: fake.client, deadline: Date.now() + 600_000, log: quiet }));
      const record = runPath(today, jstTime(), "main", r.status, r.slug);
      await ops.create(record, JSON.stringify({ at: new Date().toISOString(), slot: "main", ...r }), "application/json");
      return { r, rec: readJson(record) };
    };
    /** テーマの補充の回（route.ts と同じ締め切り） */
    const topics = async () => {
      fake.state.candidates = () => GOOD;
      const r = await quietly(() => runTopicsSlot({ store: store(), client: fake.client, deadline: Date.now() + 560_000, log: quiet }));
      return { r, rec: readJson(r.record!) };
    };
    const req = (kind: FakeRequest["kind"]) => fake.state.requests.filter((q) => q.kind === kind);
    /** 届いた要求の「種類:モデル:送り方」 */
    const sent = () => fake.state.requests.map((q) => `${q.kind}:${q.params.model}:${q.method}`);
    return { ops, fake, todays, others, readJson, post, topics, req, sent };
  }
  const topicOf = (slug?: string) => TOPICS.find((t) => t.slug === slug)!;
  const u = (input: number, output: number) => ({ ...emptyUsage(), input_tokens: input, output_tokens: output });

  try {
    // 1. 要求の形：本文と説明文
    {
      const s = setup(fewUsed);
      const { r, rec } = await s.post();
      assert.equal(r.status, "published", JSON.stringify(r));
      assert.deepEqual(s.sent(), [`article:${WRITER_MODEL}:stream`, `description:${WRITER_MODEL}:create`]);
      const [a, d] = s.fake.state.requests;
      const want = articleRequest(topicOf(r.slug));
      assert.deepEqual(a.params, want.next);
      assert.deepEqual(Object.keys(a.params).sort(), ["max_tokens", "messages", "model", "output_config", "system", "thinking"]);
      assert.equal(a.params.model, "claude-sonnet-5-5");
      assert.deepEqual(a.params.thinking, { type: "between_tools" }, "考える段階なし");
      assert.deepEqual(a.params.output_config, { effort: "high" }, "effort は output_config に");
      assert.equal(a.params.max_tokens, ARTICLE_MAX_TOKENS);
      assert.ok(ARTICLE_MAX_TOKENS >= 1.3 * 16_000 && ARTICLE_MAX_TOKENS >= 16_000, "前のモデル（16,000）の 1.3 倍以上");
      assert.equal(a.method, "stream", "16,000 を超えるのでストリーミング");
      assert.deepEqual(
        want.previous,
        { model: "claude-sonnet-4-6", max_tokens: 16_000, messages: a.params.messages, system: a.params.system },
        "前の要求の形（安全網で送る）。プロンプトは新しい要求と同じ",
      );
      const wantD = descriptionRequest(topicOf(r.slug), ARTICLE.trim());
      assert.deepEqual(d.params, wantD.next);
      assert.deepEqual(Object.keys(d.params).sort(), ["max_tokens", "messages", "model", "output_config", "thinking"]);
      assert.equal(d.params.model, "claude-sonnet-5-5");
      assert.deepEqual(d.params.thinking, { type: "between_tools" });
      const dConfig = d.params.output_config as { effort?: string; format?: { type?: string } };
      assert.deepEqual(Object.keys(dConfig).sort(), ["effort", "format"]);
      assert.equal(dConfig.effort, "high");
      assert.equal(dConfig.format?.type, "json_schema");
      assert.equal(d.params.max_tokens, 16_000, "16,000 ちょうど");
      assert.equal(d.method, "create", "16,000 以下なのでストリーミングしない");
      assert.deepEqual(wantD.previous, { model: "claude-sonnet-4-6", max_tokens: 512, messages: d.params.messages, output_config: { format: dConfig.format } });
      for (const q of s.fake.state.requests) {
        hygiene(q);
        assert.ok(q.options?.signal instanceof AbortSignal, "ストリーミングでも全体が止まるように signal を付ける");
        assert.equal(q.options?.timeout, 180_000);
        assert.equal(q.options?.maxRetries, 1);
      }
      assert.deepEqual(
        r.apiCalls!.map((c) => [c.step, c.model, c.stream, c.stop_reason]),
        [
          ["article", WRITER_MODEL, true, "end_turn"],
          ["description", WRITER_MODEL, false, "end_turn"],
        ],
      );
      assert.equal(r.costUsd, 0.03112, "本文 500＋3,000・説明文 10＋10 トークン（$2／$10）");
      assert.deepEqual(r.usage, u(510, 3010));
      assert.equal(r.model, WRITER_MODEL);
      assert.equal(r.modelFallback, undefined);
      assert.equal(rec.costUsd, 0.03112, "費用は実行の記録に残る");
      assert.equal((rec.apiCalls as unknown[]).length, 2);
      ok(`本文は ${WRITER_MODEL}（between_tools・effort high・${ARTICLE_MAX_TOKENS}・ストリーミング）、説明文は同じモデルで 16,000・ストリーミングなし。禁止の項目なし・時間の上限つき`);
    }

    // 1'. 要求の形：テーマ案と重なりの確認
    {
      const s = setup(allUsed);
      const { r, rec } = await s.topics();
      assert.equal(r.status, "added", JSON.stringify(r));
      assert.equal(r.calls, 2);
      assert.deepEqual(s.sent(), [`topics:${TOPICS_MODEL}:stream`, `review:${REVIEW_MODEL}:stream`]);
      const [t, v] = s.fake.state.requests;
      assert.deepEqual(Object.keys(t.params).sort(), ["max_tokens", "messages", "model", "output_config", "system", "thinking"]);
      assert.equal(t.params.model, "claude-haiku-5-5");
      assert.equal(t.params.max_tokens, 64_000);
      assert.equal(TOPICS_MAX_TOKENS, 64_000);
      assert.deepEqual(t.params.thinking, { type: "adaptive" });
      const tConfig = t.params.output_config as { effort?: string; format?: { type?: string } };
      assert.deepEqual(Object.keys(tConfig).sort(), ["effort", "format"]);
      assert.equal(tConfig.effort, "high");
      assert.equal(tConfig.format?.type, "json_schema");
      assert.ok(!("fallbacks" in t.params), "Haiku 5.5 に fallbacks を送らない");
      assert.ok(t.params.messages[0].content.includes(`テーマ案を ${CANDIDATES_PER_CALL} 個出してください`), "案の数は 16 個");
      assert.equal(t.options?.timeout, 300_000, "案の上限は 300 秒（確認の 120 秒を残す）");
      assert.deepEqual(Object.keys(v.params).sort(), ["max_tokens", "messages", "model", "output_config", "system", "thinking"]);
      assert.equal(v.params.model, "claude-sonnet-5-5");
      assert.equal(v.params.max_tokens, REVIEW_MAX_TOKENS);
      assert.ok(REVIEW_MAX_TOKENS >= 1.3 * 16_000);
      assert.deepEqual(v.params.thinking, { type: "between_tools" });
      const vConfig = v.params.output_config as { effort?: string; format?: { type?: string } };
      assert.deepEqual(Object.keys(vConfig).sort(), ["effort", "format"]);
      assert.equal(vConfig.effort, "high");
      assert.equal(v.options?.timeout, 180_000);
      for (const q of s.fake.state.requests) {
        hygiene(q);
        assert.ok(q.options?.signal instanceof AbortSignal);
      }
      // 前の形（安全網で送る）：モデル・max_tokens・項目とも 前のまま。プロンプトは新しい要求と同じ
      const ctx = await buildTopicContext([], [], []);
      for (const req of [topicsRequest(ctx), reviewRequest(ctx, [])]) {
        assert.deepEqual(Object.keys(req.previous).sort(), ["max_tokens", "messages", "model", "output_config", "system"]);
        assert.equal(req.previous.model, PREVIOUS_MODEL);
        assert.equal(req.previous.max_tokens, 16_000);
        assert.deepEqual(Object.keys(req.previous.output_config!), ["format"]);
        assert.deepEqual(req.previous.messages, req.next.messages);
        assert.equal(req.previous.system, req.next.system);
        assert.equal(req.stream, true);
      }
      assert.equal(r.model, TOPICS_MODEL);
      assert.equal(r.reviewModel, REVIEW_MODEL);
      assert.deepEqual(
        r.apiCalls.map((c) => [c.step, c.model, c.stream]),
        [
          ["topics", TOPICS_MODEL, true],
          ["review", REVIEW_MODEL, true],
        ],
      );
      assert.equal(r.costUsd, 0.00735, "案 1,000＋500（$0.10／$0.50）・確認 2,000＋300（$2／$10）");
      assert.equal(rec.costUsd, 0.00735, "費用は実行の記録に残る");
      ok(`テーマ案は ${TOPICS_MODEL}（adaptive・effort high・64,000・ストリーミング・fallbacks なし）、重なりの確認は ${REVIEW_MODEL}（between_tools・effort high・${REVIEW_MAX_TOKENS}・ストリーミング）`);
    }

    // 2. 先頭が thinking の塊の答え
    {
      const s = setup(fewUsed);
      s.fake.state.thinkingFirst = true;
      const { r } = await s.post();
      assert.equal(r.status, "published", JSON.stringify(r));
      const { data, content: body } = matter(s.ops.files.get(s.todays()[0])!.body);
      assert.equal(body.trim(), ARTICLE.trim(), "thinking の塊は本文に入れない");
      assert.equal(data.description, DESCRIPTION, "説明文の JSON も text の塊から読む");
      const t = setup(allUsed);
      t.fake.state.thinkingFirst = true;
      const { r: tr } = await t.topics();
      assert.equal(tr.status, "added", JSON.stringify(tr));
      assert.equal(tr.added.length, GOOD.length);
      ok("先頭が thinking の塊の答えでも、text の塊を読む（本文・説明文・テーマ案・重なりの確認）");
    }

    // 3. max_tokens・refusal は失敗にして、何も公開しない
    {
      const s = setup(fewUsed);
      const cut: FakeReply = { text: ARTICLE, stop_reason: "max_tokens" }; // 長さは足りているが、上限で切れた
      s.fake.state.articles = [cut, cut, cut];
      const { r } = await s.post();
      assert.equal(r.status, "failed", JSON.stringify(r));
      assert.equal(r.failedAttempts?.length, 3);
      assert.ok(r.failedAttempts!.every((a) => a.stopReason === "max_tokens" && a.model === WRITER_MODEL));
      assert.deepEqual(s.todays(), [], "公開しない");
      assert.deepEqual(s.others(), [], "下書きも置かない");
      assert.equal(s.req("description").length, 0, "説明文も頼まない");
      assert.equal(r.modelFallback, undefined);
      assert.ok(s.fake.state.requests.every((q) => q.params.model === WRITER_MODEL), "上限で切れても 前のモデルに戻さない");
      assert.deepEqual(r.apiCalls!.map((c) => c.stop_reason), ["max_tokens", "max_tokens", "max_tokens"], "失敗した呼び出しの費用も記録する");

      const s2 = setup(fewUsed);
      s2.fake.state.articles = [REFUSED, REFUSED, REFUSED];
      const { r: r2, rec: rec2 } = await s2.post();
      assert.equal(r2.status, "failed", JSON.stringify(r2));
      assert.equal(r2.failedAttempts?.length, 3);
      assert.ok(r2.failedAttempts!.every((a) => a.stopReason === "refusal" && a.stopCategory === "cyber"));
      assert.match(r2.failedAttempts![0].problems.join(), /refusal・category: cyber/);
      assert.ok(r2.apiCalls!.every((c) => c.stop_reason === "refusal" && c.stop_category === "cyber"));
      assert.equal((rec2.failedAttempts as { stopCategory?: string }[])[0].stopCategory, "cyber", "断りの区分は実行の記録に残る");
      assert.deepEqual(s2.todays(), []);
      assert.deepEqual(s2.others(), []);
      assert.ok(s2.fake.state.requests.every((q) => q.params.model === WRITER_MODEL), "断られても 前のモデルに戻さない");

      // 説明文が上限で切れた・断られた → その答えは使わず、本文の最初の段落から作る（記事は検査を通っているので公開する）
      for (const reply of [{ text: '{"description":"途中で', stop_reason: "max_tokens" }, REFUSED] as FakeReply[]) {
        const s3 = setup(fewUsed);
        s3.fake.state.override = (q) => (q.kind === "description" ? { reply } : undefined);
        const { r: r3 } = await s3.post();
        assert.equal(r3.status, "published", JSON.stringify(r3));
        assert.equal(matter(s3.ops.files.get(s3.todays()[0])!.body).data.description, fallbackDescription(ARTICLE.trim()));
        assert.equal(r3.apiCalls![1].stop_reason, reply.stop_reason);
        assert.equal(r3.modelFallback, undefined);
      }
      // 説明文に使わない表現（金額など）があれば、その答えは使わない
      {
        const s4 = setup(fewUsed);
        s4.fake.state.override = (q) => (q.kind === "description" ? { reply: { text: JSON.stringify({ description: "畳の表替えは1枚5,000円から。畳と和室の手入れで確かめたい手順と、つまずきやすい所を、順番にまとめて説明しています。" }), stop_reason: "end_turn" } } : undefined);
        const { r: r4 } = await s4.post();
        assert.equal(r4.status, "published", JSON.stringify(r4));
        assert.equal(matter(s4.ops.files.get(s4.todays()[0])!.body).data.description, fallbackDescription(ARTICLE.trim()));
      }
      ok("本文が上限で切れた（max_tokens）・断られた（refusal・区分 cyber を記録）回は何も置かない。説明文の切れた・断られた・金額などのある答えは使わない");
    }

    // 3'. テーマ案が上限で切れた → 案の数を半分にして1回だけ頼み直す。断られたら頼み直さない
    {
      const s = setup(allUsed);
      let n = 0;
      s.fake.state.override = (q) => (q.kind === "topics" && n++ === 0 ? { reply: { text: '{"topics":[{"title":"途中', stop_reason: "max_tokens" } } : undefined);
      const { r } = await s.topics();
      assert.equal(r.status, "added", JSON.stringify(r));
      assert.deepEqual(s.sent(), [`topics:${TOPICS_MODEL}:stream`, `topics:${TOPICS_MODEL}:stream`, `review:${REVIEW_MODEL}:stream`]);
      assert.ok(s.fake.state.topicPrompts[1].includes(`テーマ案を ${CANDIDATES_PER_CALL / 2} 個出してください`), "2 回目は半分の数");
      assert.match(r.reason ?? "", /8 個にして頼み直しました/);
      assert.equal(r.calls, 3);
      assert.deepEqual(r.apiCalls.map((c) => c.stop_reason), ["max_tokens", "end_turn", "end_turn"]);

      const s2 = setup(allUsed);
      s2.fake.state.override = (q) => (q.kind === "topics" ? { reply: { text: "", stop_reason: "max_tokens" } } : undefined);
      const { r: r2 } = await s2.topics();
      assert.equal(r2.status, "failed", JSON.stringify(r2));
      assert.equal(s2.req("topics").length, 2, "頼み直しは1回だけ");
      assert.equal(s2.req("review").length, 0);
      assert.ok(!s2.ops.files.has(TOPICS_AUTO_PATH), "一覧に何も足さない");
      assert.equal(r2.modelFallback, undefined);

      const s3 = setup(allUsed);
      s3.fake.state.override = (q) => (q.kind === "topics" ? { reply: REFUSED } : undefined);
      const { r: r3 } = await s3.topics();
      assert.equal(r3.status, "failed", JSON.stringify(r3));
      assert.equal(s3.req("topics").length, 1, "断られたら頼み直さない");
      assert.match(r3.reason ?? "", /refusal・category: cyber/);
      assert.equal(r3.apiCalls[0].stop_category, "cyber");
      assert.ok(!s3.ops.files.has(TOPICS_AUTO_PATH));
      assert.ok(s3.fake.state.requests.every((q) => q.params.model !== PREVIOUS_MODEL));

      // 重なりの確認が断られた → 新しい案は確認待ちのまま（記事には使わない）。前のモデルに戻さない
      const s4 = setup(allUsed);
      s4.fake.state.override = (q) => (q.kind === "review" ? { reply: REFUSED } : undefined);
      const { r: r4 } = await s4.topics();
      assert.equal(r4.status, "failed", JSON.stringify(r4));
      assert.equal(r4.added.length, 0);
      assert.equal(r4.pendingAfter, GOOD.length, "確認待ちのまま一覧に足す");
      assert.match(r4.reason ?? "", /refusal・category: cyber/);
      assert.ok(s4.fake.state.requests.every((q) => q.params.model !== PREVIOUS_MODEL));
      ok("テーマ案が上限で切れたら 8 個にして1回だけ頼み直す（2 回目も切れたら何も足さない）。断られたら頼み直さない。確認が断られた案は確認待ちのまま");
    }

    // 4. 安全網：400 invalid_request_error・404 not_found_error → その段だけ 前の形で1回だけ
    {
      // 本文
      const s = setup(fewUsed);
      s.fake.state.override = (q) =>
        q.kind === "article" && q.params.model === WRITER_MODEL ? { error: apiError(400, "invalid_request_error", "偽：thinking の値が不正です") } : undefined;
      const { r, rec } = await s.post();
      assert.equal(r.status, "published", JSON.stringify(r));
      assert.deepEqual(s.sent(), [`article:${WRITER_MODEL}:stream`, `article:${PREVIOUS_MODEL}:create`, `description:${WRITER_MODEL}:create`], "戻すのはその段だけ");
      assert.deepEqual(s.fake.state.requests[1].params, articleRequest(topicOf(r.slug)).previous, "前の要求の形そのもの");
      assert.deepEqual(Object.keys(s.fake.state.requests[1].params).sort(), ["max_tokens", "messages", "model", "system"]);
      assert.equal(s.fake.state.requests[1].params.max_tokens, 16_000);
      const fb = [{ step: "article", from: WRITER_MODEL, to: PREVIOUS_MODEL, status: 400, message: "偽：thinking の値が不正です" }];
      assert.deepEqual(r.modelFallback, fb);
      assert.deepEqual(rec.modelFallback, fb, "実行の記録に残る");
      assert.equal(r.model, PREVIOUS_MODEL, "記録のモデルは実際に書いたモデル");
      assert.deepEqual(r.apiCalls!.map((c) => [c.step, c.model, c.costUsd]), [
        ["article", PREVIOUS_MODEL, 0.0465],
        ["description", WRITER_MODEL, 0.00012],
      ]);

      // 説明文
      const s2 = setup(fewUsed);
      s2.fake.state.override = (q) => (q.kind === "description" && q.params.model === WRITER_MODEL ? { error: apiError(400, "invalid_request_error") } : undefined);
      const { r: r2 } = await s2.post();
      assert.equal(r2.status, "published", JSON.stringify(r2));
      assert.deepEqual(s2.sent(), [`article:${WRITER_MODEL}:stream`, `description:${WRITER_MODEL}:create`, `description:${PREVIOUS_MODEL}:create`]);
      assert.deepEqual(s2.fake.state.requests[2].params, descriptionRequest(topicOf(r2.slug), ARTICLE.trim()).previous);
      assert.equal(s2.fake.state.requests[2].params.max_tokens, 512);
      assert.equal(matter(s2.ops.files.get(s2.todays()[0])!.body).data.description, DESCRIPTION);
      assert.deepEqual(r2.modelFallback?.map((f) => [f.step, f.from, f.to, f.status]), [["description", WRITER_MODEL, PREVIOUS_MODEL, 400]]);
      assert.equal(r2.model, WRITER_MODEL);

      // テーマ案（モデルが無い＝404）
      const s3 = setup(allUsed);
      s3.fake.state.override = (q) => (q.params.model === TOPICS_MODEL ? { error: apiError(404, "not_found_error", "偽：model: claude-haiku-5-5") } : undefined);
      const { r: r3, rec: rec3 } = await s3.topics();
      assert.equal(r3.status, "added", JSON.stringify(r3));
      assert.deepEqual(s3.sent(), [`topics:${TOPICS_MODEL}:stream`, `topics:${PREVIOUS_MODEL}:create`, `review:${REVIEW_MODEL}:stream`]);
      const prev = s3.fake.state.requests[1].params;
      assert.deepEqual(Object.keys(prev).sort(), ["max_tokens", "messages", "model", "output_config", "system"]);
      assert.equal(prev.max_tokens, 16_000);
      assert.deepEqual(Object.keys(prev.output_config!), ["format"]);
      assert.deepEqual(prev.messages, s3.fake.state.requests[0].params.messages, "プロンプトは同じ");
      const fb3 = [{ step: "topics", from: TOPICS_MODEL, to: PREVIOUS_MODEL, status: 404, message: "偽：model: claude-haiku-5-5" }];
      assert.deepEqual(r3.modelFallback, fb3);
      assert.deepEqual(rec3.modelFallback, fb3, "テーマの補充の記録にも残る");

      // 重なりの確認
      const s4 = setup(allUsed);
      s4.fake.state.override = (q) => (q.kind === "review" && q.params.model === REVIEW_MODEL ? { error: apiError(400, "invalid_request_error") } : undefined);
      const { r: r4 } = await s4.topics();
      assert.equal(r4.status, "added", JSON.stringify(r4));
      assert.deepEqual(s4.sent(), [`topics:${TOPICS_MODEL}:stream`, `review:${REVIEW_MODEL}:stream`, `review:${PREVIOUS_MODEL}:create`]);
      assert.equal(s4.fake.state.requests[2].params.max_tokens, 16_000);
      assert.deepEqual(r4.modelFallback?.map((f) => f.step), ["review"]);

      // 前の形も断られたら、そこで止める（やり直しは1回だけ）
      const s5 = setup(fewUsed);
      s5.fake.state.override = (q) => (q.kind === "article" ? { error: apiError(400, "invalid_request_error") } : undefined);
      const { r: r5 } = await s5.post();
      assert.equal(r5.status, "failed");
      assert.deepEqual(s5.sent(), [`article:${WRITER_MODEL}:stream`, `article:${PREVIOUS_MODEL}:create`]);
      assert.equal(r5.modelFallback?.length, 1);
      assert.deepEqual(s5.todays(), []);

      // 429・5xx ではやり直さない（SDK の再試行と、予備の回に任せる）
      for (const [status, type] of [
        [429, "rate_limit_error"],
        [500, "api_error"],
        [529, "overloaded_error"],
      ] as const) {
        const s6 = setup(fewUsed);
        s6.fake.state.override = (q) => (q.kind === "article" ? { error: apiError(status, type) } : undefined);
        const { r: r6 } = await s6.post();
        assert.equal(r6.status, "failed");
        assert.deepEqual(s6.sent(), [`article:${WRITER_MODEL}:stream`], `${status} では 前のモデルでやり直さない`);
        assert.equal(r6.modelFallback, undefined);
        assert.deepEqual(s6.todays(), []);
      }

      // 安全網の対象の見分け方（本物の SDK のエラー）
      assert.deepEqual(rejectedRequest(apiError(400, "invalid_request_error", "a")), { status: 400, message: "a" });
      assert.deepEqual(rejectedRequest(apiError(404, "not_found_error", "b")), { status: 404, message: "b" });
      for (const e of [
        apiError(429, "rate_limit_error"),
        apiError(500, "api_error"),
        apiError(529, "overloaded_error"),
        apiError(401, "authentication_error"),
        apiError(404, "invalid_request_error"),
        new APIUserAbortError(),
        new Error("接続の失敗"),
        null,
      ]) {
        assert.equal(rejectedRequest(e), null, String(e));
      }
      ok("安全網：400 invalid_request_error・404 not_found_error の段だけ 前のモデルと形で1回やり直し、modelFallback を記録。429・5xx・時間切れ・断り・上限ではやり直さない");
    }

    // 5. 費用の目安
    {
      assert.equal(costOf("claude-sonnet-5-5", u(500, 3000)), 0.031);
      assert.equal(costOf("claude-sonnet-4-6", u(500, 3000)), 0.0465);
      assert.equal(costOf("claude-haiku-5-5", u(1000, 500)), 0.00035);
      assert.equal(costOf("claude-haiku-5-5", u(150_000, 1000)), 0.0775, "10 万トークンを超えるプロンプトは高い料金");
      assert.equal(costOf("claude-sonnet-5-5", { input_tokens: 100, output_tokens: 0, cache_creation_input_tokens: 1000, cache_read_input_tokens: 10_000 }), 0.0037);
      ok("費用の目安：Sonnet 5.5 $2／$10・Haiku 5.5 $0.10／$0.50（10 万トークン超は $0.50／$2.50）・Sonnet 4.6 $3／$15（100 万トークンあたり）");
    }
  } finally {
    for (const r of roots) fs.rmSync(r, { recursive: true, force: true });
  }
  console.log(results.join("\n"));
  console.log(`\n${results.length} 件の試験に合格しました。`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
