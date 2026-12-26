/**
 * 用意したテーマ（lib/daily-post-curated.ts）、テーマの補充（lib/daily-post-topics.ts）と、検査に落ちた記事の書き直し（lib/daily-post.ts）の試験。
 *   npx tsx scripts/test-daily-post-topics.ts
 * 外部に何も送らない（Claude は scripts/daily-post-test-helpers.ts の偽物、Blob はメモリーの中）。
 * 固定ページの検索語・コラムとお悩みの題名は、サイトの本物のデータ（lib/daily-post-owned.ts・data/）で比べる。
 * 確かめること：
 *   0. 用意したテーマ：40 件以上・形・禁止の語が無い・検索語が固定ページやほかのテーマと重ならない・題名が既存の記事（content/blog）・コラム・
 *      固定ページ・ほかのテーマと近くない・つなぐページがある。180 日分を選んでみて、季節の外のテーマを選ばず、同じカテゴリが続かない
 *   1. 本文の検査：最後まで書き終えていない（max_tokens＝途中で切れた・refusal＝断られた）・短い・見出しが足りない記事は通さない
 *   2. テーマ案の検査：通る案だけ足す。重なり（記事・用意したテーマ・同じ回の案）・サイトに無い事実・形の崩れ・禁止の語・
 *      固定ページの検索語は外し、理由を残す
 *   3. 未使用のテーマが 30 件以上なら、Claude を呼ばずに skipped（記録を残す）
 *   4. 少なければ補充して Blob に保存する（Claude は 2 回：案を出す・既存のページとの重なりを確かめる）。記録に足した題名・
 *      外した案と理由・重なりで外したテーマ・使ったトークン。重なりの確認を通っていないテーマは
 *      記事に使わず、次の補充の回で確かめる。確認が失敗したら、新しい案は確認待ちのまま足す
 *   5. 記事の回は、用意したテーマが先、使い切ったら Claude のテーマ（古いものから）
 *   6. 一覧は消さずに足す（形の分からない項目も残す）。壊れた一覧は書き換えない。鍵はどの結果でも消える・古い鍵は引き継ぐ
 *   7. テーマ生成の失敗 → failed の記録・記事は置かない・鍵は残らない
 *   8. テーマが1つも残っていない記事の回は、その場で1回だけ補充して書く（一覧に書けなくても、その回は書ける）
 *   9. 検査に落ちた記事は公開も下書きもせず、同じ回の中で別のテーマで書き直す（最大 3 テーマ）。落ちた記事は実行の記録にだけ。
 *      その日に落ちたテーマは、予備の回でも使わない。残り時間が足りなければ次のテーマを始めない
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { LOCKS_PREFIX, POSTS_PREFIX, RUNS_PREFIX, TOPICS_AUTO_PATH, TOPICS_LOCK_PATH, jstTime, memoryBlobOps, runPath } from "../lib/blog-blob";
import { BLOG_CATEGORIES, readLocalPosts } from "../lib/blog";
import {
  ARTICLE_MAX_TOKENS,
  CATEGORIES,
  TOPICS,
  checkArticle,
  countUnusedTopics,
  pickTopic,
  runDailyPost,
  seasonDeferredTopics,
  todayStr,
  topicSelectable,
  type AutoTopic,
  type RunResult,
} from "../lib/daily-post";
import { INTERNAL_LINKS } from "../lib/daily-post-check";
import { OWNED_KEYWORDS } from "../lib/daily-post-owned";
import { BlobStore, LOCK_STALE_MS } from "../lib/daily-post-store";
import {
  BANNED_IN_TOPIC,
  MIN_UNUSED_TOPICS,
  TITLE_DICE_REJECT,
  buildTopicContext,
  buildTopicsPrompt,
  loadPageTitles,
  normalizeKeyword,
  runTopicsSlot,
  titleDice,
  validateCandidates,
} from "../lib/daily-post-topics";
import { isMerged } from "../lib/merged-pages";
import { GUIDE_PAGES } from "../data/pages";
import { ARTICLE, fakeClient, localPostsIn, makeContentDir, type FakeReply } from "./daily-post-test-helpers";

/** 検査を通るはずの案（本物の固定ページ・コラム・既存の記事・用意したテーマと重ならない題名と検索語） */
const GOOD = [
  { title: "畳の下に新聞紙を敷くのはなぜ？｜昔の習慣と今の住まいでの考え方", slug: "test-newspaper-under-tatami", category: "畳の基礎知識", keyword: "畳の下 新聞紙", tags: ["畳の下", "新聞紙", "昔の習慣"], searchIntent: "畳を上げたら新聞紙が出てきたので、敷く意味を知りたい", factsUsed: ["readers", "categories"] },
  { title: "鴨居と敷居と長押の名前｜電話で和室の場所を伝えるときの言い方", slug: "test-room-part-names", category: "和室リフォーム", keyword: "鴨居 敷居 違い", tags: ["鴨居", "敷居", "長押"], searchIntent: "和室の部分の名前を知って、場所を正しく伝えたい", factsUsed: ["readers"] },
  { title: "襖の上から壁紙を貼れる？｜はがすときに困らない下準備の考え方", slug: "test-wallpaper-over-fusuma", category: "襖・障子", keyword: "襖 壁紙 貼る", tags: ["襖のアレンジ", "壁紙", "下準備"], searchIntent: "襖に壁紙を貼って模様替えしたいが、元に戻せるか知りたい", factsUsed: ["services"] },
  { title: "庫裏の広間を貸し出すとき｜座卓の動かし方を決めておく張り紙の例", slug: "test-hall-rental-notice", category: "法人・施設向け", keyword: "庫裏 広間 貸し出し", tags: ["庫裏", "広間", "座卓の移動"], searchIntent: "広間を貸し出すときに、畳を傷めない使い方を伝えたい", factsUsed: ["readers"] },
  { title: "退去の立ち会いで和室を見る順番｜その場で書き残しておきたい所", slug: "test-move-out-check-order", category: "賃貸・原状回復", keyword: "退去立ち会い 和室", tags: ["退去立ち会い", "和室の確認", "記録の残し方"], searchIntent: "退去の立ち会いで和室のどこを見ればよいか知りたい", factsUsed: ["readers"] },
  { title: "座椅子の滑り止めが畳に貼りついたら｜はがし方と次に敷く物の選び方", slug: "test-floor-chair-sticking", category: "畳のお手入れ", keyword: "座椅子 滑り止め 畳", tags: ["座椅子", "滑り止め", "貼りつき"], searchIntent: "座椅子の裏が畳に貼りついたときのはがし方を知りたい", factsUsed: ["company"] },
];

/** 外すはずの案と、理由に出るはずの言葉 */
const BAD: { c: Record<string, unknown>; why: RegExp }[] = [
  { c: { ...GOOD[0], slug: "test-dup-title", keyword: "重複の試験 題名", title: TOPICS[5].title }, why: /題名が.*と近い/ },
  { c: { ...GOOD[1], slug: TOPICS[3].slug, keyword: "重複の試験 スラッグ", title: "和室の照明のひもが短いときに自分で伸ばす前の確かめ方" }, why: /slug「.*」はすでに使われている/ },
  { c: { ...GOOD[2], slug: "test-unknown-fact", keyword: "事実の試験 一", title: "網戸の外枠がゆがんだときに持ち運びで気をつける持ち方", factsUsed: ["award"] }, why: /factsUsed にサイトの事実に無い id/ },
  { c: { title: "短い", slug: "Bad_Slug", category: "marketing", keyword: "", tags: "x", searchIntent: "", factsUsed: [] }, why: /title の長さ/ },
  { c: { title: "短い題名の試験", slug: "Bad_Slug" }, why: /slug「bad_slug」の形/ },
  { c: { ...GOOD[3], slug: "test-bad-category", keyword: "カテゴリの試験", title: "長押に掛け時計をつるす金具の選び方と外したあとの始末", category: "tatami-basics" }, why: /category「tatami-basics」はサイトのカテゴリに無い/ },
  { c: { ...GOOD[4], slug: "test-no-facts", keyword: "事実の試験 二", title: "座布団の表と裏の見分け方と重ねてしまうときの向き", factsUsed: [] }, why: /factsUsed が無い/ },
  { c: { ...GOOD[5], slug: "test-banned-price", keyword: "見直し 費用", title: "和室の天井板を替える費用の決まり方と頼む前の下調べ" }, why: /禁止の語「費用」/ },
  { c: { ...GOOD[5], slug: "test-banned-number", keyword: "見直し 項目", title: "和室を使わないときに見回りたい5つの場所と書き留め方" }, why: /禁止の語「5」/ },
  { c: { ...GOOD[5], slug: "test-banned-area", keyword: "雨戸 直し方", title: "葛飾区の戸建てで雨戸が重くなったときに見る所と直し方" }, why: /禁止の語「葛飾」/ },
  { c: { ...GOOD[5], slug: "test-banned-claim", keyword: "天井 しみ", title: "天井のしみが必ず消える掃除のしかたと道具のそろえ方" }, why: /禁止の語「必ず」/ },
  { c: { ...GOOD[5], slug: "test-banned-subsidy", keyword: "手すり 取り付け", title: "手すりの取り付けに使える補助制度の調べ方と申し込みの順" }, why: /禁止の語「補助」/ },
  { c: { ...GOOD[0], slug: "test-owned-keyword", keyword: "カビ 畳", title: "黒い点々を見つけた朝に窓を開ける前にやっておくこと" }, why: /検索語「カビ 畳」は .* が受け持つ/ },
  { c: { ...GOOD[0], slug: "test-owned-spelling", keyword: "ふすま 貼り替え", title: "引き違いの戸の紙を新しくする日の部屋の使い方と置き場所" }, why: /検索語「ふすま 貼り替え」は \/fusuma が受け持つ/ },
  { c: { ...GOOD[3], slug: "test-near-duplicate", keyword: "庫裏 座卓", title: "庫裏の広間を貸し出すとき｜座卓の動かし方を決めておく張り紙の書き方" }, why: /同じ回の案/ },
];

const ALL_USED = TOPICS.map((t) => ({ slug: t.slug, title: t.title, category: t.category }));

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
  const allUsed = content(ALL_USED);
  const fewUsed = content(ALL_USED.slice(0, 3));
  const quiet = () => {};

  /** 1つの Blob と偽の Claude で動かす道具 */
  function setup(dirs: { dir: string }) {
    const ops = memoryBlobOps();
    const fake = fakeClient();
    const store = () => new BlobStore(ops, localPostsIn(dirs.dir));
    const keys = (prefix: string) => [...ops.files.keys()].filter((p) => p.startsWith(prefix));
    const todays = () => keys(`${POSTS_PREFIX}${today}/`);
    const clearToday = () => todays().forEach((p) => ops.files.delete(p));
    const pool = () => {
      const raw = ops.files.get(TOPICS_AUTO_PATH)?.body;
      return raw ? (JSON.parse(raw) as { version: number; topics: Record<string, unknown>[] }) : null;
    };
    const records = (kind: string) => keys(`${RUNS_PREFIX}${today}/`).filter((p) => p.includes(`-${kind}-`));
    const readJson = (p: string) => JSON.parse(ops.files.get(p)!.body) as Record<string, unknown>;
    /** 記事の回（route.ts と同じ形で実行の記録も残す） */
    const post = async (slot: string, deadlineMs = 600_000) => {
      const r = await runDailyPost({ store: store(), client: fake.client, deadline: Date.now() + deadlineMs, log: quiet });
      await ops.create(runPath(today, jstTime(), slot, r.status, r.slug), JSON.stringify({ at: new Date().toISOString(), slot, ...r }), "application/json");
      return r;
    };
    return { ops, fake, store, keys, todays, clearToday, pool, records, readJson, post };
  }
  const noLocks = (ops: ReturnType<typeof memoryBlobOps>) => assert.deepEqual([...ops.files.keys()].filter((p) => p.startsWith(LOCKS_PREFIX)), [], "鍵は残らない");
  const noDrafts = (ops: ReturnType<typeof memoryBlobOps>) =>
    assert.deepEqual([...ops.files.keys()].filter((p) => !/^blog\/(posts|runs|state)\//.test(p)), [], "下書きなど、ほかの場所に何も置かない");

  try {
    // 0. 用意したテーマ（本物の記事・コラム・固定ページと比べる）
    {
      const posts = readLocalPosts();
      const { columns, pages } = await loadPageTitles();
      assert.ok(posts.length >= 80 && columns.length >= 10 && pages.length >= 50, `比べる相手を読めている（${posts.length}・${columns.length}・${pages.length}）`);
      assert.deepEqual([...CATEGORIES].sort(), BLOG_CATEGORIES.map((c) => c.name).sort(), "カテゴリは lib/blog.ts と同じ");
      assert.ok(TOPICS.length >= 40, `用意したテーマは ${TOPICS.length} 件`);
      assert.equal(new Set(TOPICS.map((t) => t.slug)).size, TOPICS.length, "slug は重ならない");
      const ownedList = OWNED_KEYWORDS.flatMap((o) => o.keywords.map((k) => [normalizeKeyword(k), o.url] as const));
      const owned = new Map(ownedList);
      assert.deepEqual(ownedList.filter(([k, url]) => owned.get(k) !== url), [], "1つの検索語は、1つのページだけが受け持つ（lib/daily-post-owned.ts）");
      assert.deepEqual(OWNED_KEYWORDS.map((o) => o.url).filter(isMerged), [], "検索語の一覧に、まとめた URL が残っていない（lib/merged-pages.ts）");
      const ownedUrls = new Set(OWNED_KEYWORDS.map((o) => o.url));
      assert.deepEqual(GUIDE_PAGES.map((p) => p.path).filter((p) => !ownedUrls.has(p)), [], "案内のページ（data/pages.ts）は、どれも受け持つ検索語がある");
      const keywords = new Map<string, string>();
      const others = [...posts.map((p) => ({ title: p.title, where: `記事 ${p.slug}` })), ...columns.map((c) => ({ title: c.title, where: `コラム ${c.slug}` })), ...pages.map((p) => ({ title: p.title, where: p.url }))];
      const problems: string[] = [];
      const near: { d: number; a: string; b: string }[] = [];
      TOPICS.forEach((t, i) => {
        const bad = (why: string) => problems.push(`${t.slug}：${why}`);
        if (t.title.length < 20 || t.title.length > 48) bad(`title ${t.title.length} 文字`);
        if (!/^[a-z]+(?:-[a-z]+){1,7}$/.test(t.slug)) bad("slug の形");
        if (posts.some((p) => p.slug === t.slug)) bad("slug が既存の記事と同じ");
        if (!CATEGORIES.includes(t.category)) bad(`カテゴリ ${t.category}`);
        if (t.tags.length < 3 || t.tags.length > 5) bad(`tags ${t.tags.length} 個`);
        if (!t.searchIntent || t.searchIntent.length < 10) bad("検索意図が無い");
        if (!t.points || t.points.length < 60) bad("要点が短い");
        if (!t.links || t.links.length < 1 || t.links.some((p) => !(p in INTERNAL_LINKS))) bad(`つなぐページ ${t.links?.join("・")}`);
        for (const { re, why } of BANNED_IN_TOPIC) for (const x of [t.title, ...t.tags]) if (re.test(x)) bad(`禁止の語「${x.match(re)![0]}」（${why}）`);
        const k = normalizeKeyword(t.tags[0]);
        if (owned.has(k)) bad(`検索語「${t.tags[0]}」は ${owned.get(k)} が受け持つ`);
        if (keywords.has(k)) bad(`検索語「${t.tags[0]}」が ${keywords.get(k)} と同じ`);
        keywords.set(k, t.slug);
        for (const o of [...others, ...TOPICS.slice(0, i).map((x) => ({ title: x.title, where: `テーマ ${x.slug}` }))]) {
          const d = titleDice(t.title, o.title);
          near.push({ d, a: t.title, b: `${o.where}「${o.title}」` });
          if (d >= TITLE_DICE_REJECT) bad(`題名が ${o.where}「${o.title}」と近い（${d.toFixed(2)}）`);
        }
      });
      assert.deepEqual(problems, []);
      near.sort((a, b) => b.d - a.d);
      if (process.env.SHOW) for (const n of near.slice(0, 15)) console.log(n.d.toFixed(2), n.a, "／", n.b);

      // 180 日分を選んでみる（用意したテーマだけ）
      const used = posts.map((p) => ({ slug: p.slug, title: p.title, category: p.category }));
      const plan: { day: string; slug: string; category: string }[] = [];
      for (let i = 0; i < 180; i++) {
        const day = new Date(Date.UTC(2026, 11, 27 + i)).toISOString().slice(0, 10);
        const t = pickTopic(used, [], new Set(), day);
        if (!t) break;
        assert.ok(topicSelectable(t, day), `${day}：季節の外の「${t.title}」を選ばない`);
        plan.push({ day, slug: t.slug, category: t.category });
        used.push({ slug: t.slug, title: t.title, category: t.category });
      }
      if (process.env.SHOW) for (const p of plan) console.log(p.day, p.category, p.slug);
      const days = plan.length;
      assert.ok(days >= 40, `用意したテーマだけで ${days} 日分`);
      const repeats = plan.slice(1, 40).filter((p, i) => p.category === plan[i].category).length;
      assert.equal(repeats, 0, "はじめの 40 日は、同じカテゴリが2日続かない");
      const left = seasonDeferredTopics(used, [], plan[plan.length - 1].day);
      ok(`用意したテーマ ${TOPICS.length} 件：既存の記事 ${posts.length} 本・コラム ${columns.length} 本・固定ページと重ならない（題名の近さの最大 ${near[0].d.toFixed(2)}）。${plan[0].day} から ${days} 日分、季節の外は選ばず同じカテゴリも続かない（季節待ち ${left.length} 件）`);
    }

    // 1. 本文の検査
    const good = { body: ARTICLE.trim(), stopReason: "end_turn" };
    assert.deepEqual(checkArticle(good), []);
    assert.match(checkArticle({ ...good, stopReason: "max_tokens" }).join(), /途中で切れました/, "長さが足りていても、上限で切れた記事は通さない");
    assert.match(checkArticle({ body: "", stopReason: "refusal" }).join(), /断りました/);
    assert.match(checkArticle({ ...good, stopReason: null }).join(), /最後まで書き終えていません/);
    assert.match(checkArticle({ body: ARTICLE.slice(0, 900), stopReason: "end_turn" }).join(), /短すぎます/);
    assert.match(checkArticle({ body: ARTICLE.replace(/^## /gm, "### "), stopReason: "end_turn" }).join(), /見出し/);
    assert.match(checkArticle({ body: `\`\`\`markdown\n${ARTICLE}\n\`\`\``, stopReason: "end_turn" }).join(), /コードブロック/);
    assert.ok(ARTICLE_MAX_TOKENS >= 1.3 * 16_000);
    assert.match(checkArticle({ body: `${ARTICLE}\n表替えは1枚5,000円からです。`, stopReason: "end_turn" }).join(), /金額/, "事実と言葉の検査も通す（scripts/test-daily-post-check.ts）");
    ok("本文の検査：途中で切れた（max_tokens）・断られた（refusal）・短い・見出しが足りない・全体をコードで囲んだ・使わない表現のある記事は通さない");

    // 2. テーマ案の検査（本物の固定ページ・コラムのデータと比べる）
    const existingAll = ALL_USED.map((p) => ({ slug: p.slug, title: p.title, category: p.category }));
    const ctx = await buildTopicContext(existingAll, [], []);
    assert.ok(ctx.columns.length >= 10 && ctx.pages.length >= 50, "コラムと固定ページの題名を読めている");
    assert.ok(ctx.owned.size > 50, "固定ページの検索語を読めている");
    const v = validateCandidates([...GOOD, ...BAD.map((b) => b.c)], ctx, "2026-12-26T00:00:00.000Z");
    assert.deepEqual(v.accepted.map((t) => t.slug), GOOD.map((g) => g.slug), JSON.stringify(v.rejected, null, 1));
    assert.equal(v.rejected.length, BAD.length);
    BAD.forEach((b, i) => assert.ok(v.rejected[i].reasons.some((r) => b.why.test(r)), `${b.why}：${JSON.stringify(v.rejected[i])}`));
    for (const t of v.accepted) {
      assert.equal(t.source, "auto");
      assert.equal(t.tags[0], t.keyword, "tags の先頭は狙う検索語（本文の対象キーワードになる）");
      assert.ok(t.tags.length >= 3 && t.tags.length <= 5);
    }
    assert.ok(titleDice("畳の上にカーペットを敷くなら｜湿気をためない敷き方と外す頻度", "畳の上にカーペットを敷くとき｜湿気をためない敷き方と外す回数") > 0.7, "言い換えは近い");
    assert.equal(TITLE_DICE_REJECT, 0.5);
    ok(`テーマ案の検査：${GOOD.length} 案を通し、${BAD.length} 案（題名の重なり・slug の重なり・無い事実・形・カテゴリ・禁止の語・固定ページの検索語・同じ回の近い案）を理由つきで外す`);

    // 3. 未使用が 30 件以上 → Claude を呼ばない
    {
      const s = setup(fewUsed);
      const r = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r.status, "skipped", JSON.stringify(r));
      assert.equal(s.fake.state.calls, 0, "Claude を呼ばない");
      assert.equal(r.unusedBefore, countUnusedTopics(ALL_USED.slice(0, 3), []), "季節の外のテーマは数えない");
      assert.ok(r.unusedBefore >= MIN_UNUSED_TOPICS);
      assert.equal(s.records("topics").length, 1);
      assert.match(s.records("topics")[0], /-topics-skipped\.json$/);
      assert.equal(r.record, s.records("topics")[0]);
      assert.equal(r.pendingAfter, 0);
      assert.equal(s.pool(), null, "一覧は作らない");
      noLocks(s.ops);
      ok(`未使用のテーマが ${r.unusedBefore} 件（${MIN_UNUSED_TOPICS} 件以上）なら Claude を呼ばずに skipped（記録 ${r.record}）`);
    }

    // 4〜6. 補充 → 保存 → 記事の回で使う／用意したテーマが先／一覧は消さない・壊れた一覧は書き換えない
    {
      const s = setup(allUsed);
      s.fake.state.candidates = () => [...GOOD, ...BAD.map((b) => b.c)];
      s.fake.state.sameIntent = new Set([GOOD[5].slug]);
      const r = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r.status, "added", JSON.stringify(r));
      assert.equal(r.unusedBefore, 0);
      assert.equal(r.calls, 2, "案を出す1回＋重なりの確認1回（上限 2 回）");
      assert.equal(s.fake.state.topicCalls, 1);
      assert.equal(s.fake.state.reviewCalls, 1);
      assert.deepEqual(s.fake.state.reviewedSlugs[0], GOOD.map((g) => g.slug), "機械の検査を通った案だけを確かめさせる");
      assert.ok(s.fake.state.topicPrompts[0].includes(TOPICS[0].title), "既存の記事の題名をプロンプトに載せる");
      assert.ok(s.fake.state.reviewPrompts[0].includes(TOPICS[0].title), "重なりの確認にも既存の記事の題名を載せる");
      assert.ok(s.fake.state.reviewPrompts[0].includes("/column"), "コラムと照らし合わせる");
      assert.deepEqual(r.added.map((t) => t.slug), GOOD.slice(0, 5).map((g) => g.slug), "重なりの確認を通った案だけ使えるようにする");
      assert.deepEqual(r.retired.map((t) => t.slug), [GOOD[5].slug]);
      assert.match(r.retired[0].reason, /「試験の既存の記事」と検索意図が同じ/);
      assert.equal(r.rejected.length, BAD.length);
      assert.equal(r.unusedAfter, GOOD.length - 1);
      assert.equal(r.pendingAfter, 0);
      assert.ok(r.usage.input_tokens > 0 && r.costUsd > 0);
      const file = s.pool()!;
      assert.equal(file.version, 1);
      assert.deepEqual(file.topics.map((t) => t.slug), GOOD.map((g) => g.slug), "重なったテーマも一覧には残す（同じ案を二度考えさせない）");
      for (const t of file.topics) assert.ok(t.source === "auto" && t.createdAt && t.keyword && Array.isArray(t.factsUsed) && t.searchIntent && t.reviewedAt);
      assert.equal(file.topics[5].retired, true);
      assert.match(String(file.topics[5].retiredReason), /検索意図が同じ/);
      assert.ok(file.topics.slice(0, 5).every((t) => !t.retired));
      const rec = s.readJson(r.record!);
      assert.equal(rec.slot, "topics");
      assert.equal((rec.added as unknown[]).length, GOOD.length - 1);
      assert.equal((rec.retired as unknown[]).length, 1);
      assert.ok((rec.rejected as { reasons: string[] }[]).every((x) => x.reasons.length > 0), "外した案には理由がある");
      assert.match(r.record!, /-topics-added\.json$/);
      noLocks(s.ops);
      ok(`補充：未使用 0 件 → Claude 2 回（案・重なりの確認）で ${r.added.length} 件を Blob の ${TOPICS_AUTO_PATH} に保存（機械の検査で外した ${r.rejected.length} 案・既存と重なった ${r.retired.length} 件は理由つきで記録）`);

      // 次の補充の回の案は、重なって外したテーマも「外したテーマ」として避けさせる
      const ctxAfter = await buildTopicContext(existingAll, await s.store().readAutoTopics(), []);
      assert.match(buildTopicsPrompt(ctxAfter), new RegExp(`外したテーマ[^#]*${GOOD[5].title.slice(0, 10)}`));

      // 記事の回は Claude のテーマ（古いものから）を使う。補充はしない
      const before = s.fake.state.topicCalls;
      const p = await s.post("main");
      assert.equal(p.status, "published", JSON.stringify(p));
      assert.equal(p.topicSource, "auto");
      assert.equal(p.slug, GOOD[0].slug, "古いものから（同じ時刻なら一覧の順）");
      assert.equal(s.fake.state.topicCalls, before, "テーマが残っているので、その場の補充はしない");
      assert.equal(s.todays().length, 1);
      noLocks(s.ops);
      noDrafts(s.ops);
      ok(`用意したテーマを使い切った記事の回は、Claude のテーマ（${p.slug}）で公開する`);

      // 用意したテーマが残っていれば、そちらが先
      const autoPool = await s.store().readAutoTopics();
      const few = ALL_USED.slice(0, 3);
      const curated = pickTopic(few, autoPool);
      assert.ok(curated && TOPICS.some((t) => t.slug === curated.slug), "用意したテーマが先");
      assert.equal(pickTopic(existingAll, autoPool)?.slug, GOOD[0].slug);
      assert.equal(pickTopic(existingAll, autoPool, new Set([GOOD[0].slug]))?.slug, GOOD[1].slug, "除くテーマは飛ばす");
      assert.equal(countUnusedTopics(existingAll, autoPool), GOOD.length - 1, "重なって外したテーマは数えない");
      assert.equal(pickTopic(existingAll, autoPool, new Set(GOOD.slice(0, 5).map((g) => g.slug))), null, "重なって外したテーマは使わない");
      const sFew = setup(fewUsed);
      sFew.ops.files.set(TOPICS_AUTO_PATH, s.ops.files.get(TOPICS_AUTO_PATH)!);
      const pc = await sFew.post("main");
      assert.equal(pc.status, "published");
      assert.equal(pc.topicSource, "curated", "Claude のテーマがあっても、用意したテーマが残っていればそちら");
      ok(`用意したテーマが残っていれば、そちらが先（${pc.slug}）`);

      // 一覧は消さずに足す（形の分からない項目も残す）・古い鍵は引き継ぐ
      const hand = { note: "手で足した、形の分からない項目" };
      s.ops.files.set(TOPICS_AUTO_PATH, { ...s.ops.files.get(TOPICS_AUTO_PATH)!, body: JSON.stringify({ version: 1, topics: [hand, ...file.topics] }) });
      await s.ops.create(TOPICS_LOCK_PATH, JSON.stringify({ runId: "stopped-run" }), "application/json");
      s.ops.age(TOPICS_LOCK_PATH, LOCK_STALE_MS + 60_000);
      const extra: AutoTopic = { ...(file.topics[0] as unknown as AutoTopic), slug: "test-extra-topic", title: "試験で足すテーマ：駐車場の案内図を描き直す前の確認", keyword: "案内図 描き直し" };
      const added = await s.store().addAutoTopics([extra, { ...extra, slug: "test-extra-topic-two" }], (t, current) => (current.some((x) => x.title === t.title) ? "同じ題名" : null));
      assert.deepEqual(added.added.map((t) => t.slug), ["test-extra-topic"]);
      assert.equal(added.dropped[0].reason, "同じ題名");
      const after = s.pool()!;
      assert.deepEqual(after.topics[0], hand, "形の分からない項目も消さない");
      assert.equal(after.topics.length, file.topics.length + 2);
      noLocks(s.ops);
      ok("一覧は消さずに後ろに足す（形の分からない項目も残す）・15分より古い一覧の鍵は引き継ぎ、終わったら消す");

      // 壊れた一覧は書き換えない（毎朝の回は failed）
      s.ops.files.set(TOPICS_AUTO_PATH, { ...s.ops.files.get(TOPICS_AUTO_PATH)!, body: "{ 壊れた" });
      const broken = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(broken.status, "failed");
      assert.match(broken.reason ?? "", /JSON として読めません/);
      assert.equal(s.ops.files.get(TOPICS_AUTO_PATH)!.body, "{ 壊れた", "壊れた一覧はそのまま");
      assert.match(broken.record ?? "", /-topics-failed\.json$/);
      noLocks(s.ops);
      ok("壊れた一覧は書き換えない（毎朝の回は failed の記録を残す）");
    }

    // 確認待ちの古いテーマ（reviewedAt が無い）は使わず、次の補充の回で確かめる
    {
      const s = setup(allUsed);
      const legacyAt = "2026-12-01T09:31:00.000Z";
      const legacy = GOOD.slice(0, 4).map((g) => ({ ...g, tags: g.tags, source: "auto", createdAt: legacyAt }));
      const unknownEntry = { note: "形の分からない項目" };
      await s.ops.create(TOPICS_AUTO_PATH, JSON.stringify({ version: 1, topics: [...legacy, unknownEntry] }), "application/json");
      const before = await s.store().readAutoTopics();
      assert.equal(before.length, 4);
      assert.equal(countUnusedTopics(existingAll, before), 0, "確認待ちのテーマは数えない");
      assert.equal(pickTopic(existingAll, before), null, "確認待ちのテーマは記事に使わない");

      s.fake.state.candidates = () => GOOD.slice(4);
      s.fake.state.sameIntent = new Set([GOOD[1].slug]);
      s.fake.state.omitVerdict = new Set([GOOD[3].slug]);
      const r = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r.status, "added", JSON.stringify(r));
      assert.equal(r.calls, 2);
      assert.deepEqual(s.fake.state.reviewedSlugs[0], [...GOOD.slice(4), ...GOOD.slice(0, 4)].map((g) => g.slug), "新しい案と確認待ちのテーマを1回で確かめる");
      assert.deepEqual(r.added.map((t) => t.slug), GOOD.slice(4).map((g) => g.slug));
      assert.deepEqual(r.approved.map((t) => t.slug), [GOOD[0].slug, GOOD[2].slug]);
      assert.deepEqual(r.retired.map((t) => t.slug), [GOOD[1].slug]);
      assert.equal(r.pendingAfter, 1, "返事に無かったテーマは確認待ちのまま");
      assert.equal(r.unusedAfter, 4);
      const file = s.pool()!;
      assert.equal(file.topics.length, 7, "項目は消さない（形の分からない項目も残す）");
      assert.deepEqual(file.topics[4], unknownEntry);
      assert.deepEqual(file.topics.map((t) => t.slug ?? null), [...GOOD.slice(0, 4).map((g) => g.slug), null, ...GOOD.slice(4).map((g) => g.slug)], "並びも変えない");
      assert.ok(file.topics[0].reviewedAt && !file.topics[0].retired);
      assert.equal(file.topics[1].retired, true);
      assert.ok(!file.topics[3].reviewedAt, "返事に無かったテーマには印を付けない");
      const after = await s.store().readAutoTopics();
      assert.equal(pickTopic(existingAll, after)?.slug, GOOD[0].slug, "確かめて通った古いテーマから使う");
      noLocks(s.ops);
      ok(`確認待ちの古いテーマは記事に使わず、次の補充の回で新しい案と一緒に確かめる（通った ${r.approved.length} 件・重なった ${r.retired.length} 件・返事に無く確認待ちのまま ${r.pendingAfter} 件）`);
    }

    // 重なりの確認が失敗 → 新しい案は確認待ちのまま足し（記事には使わない）、次の回で確かめる
    {
      const s = setup(allUsed);
      s.fake.state.candidates = (n) => (n === 1 ? GOOD : []);
      s.fake.state.reviewFail = true;
      const r = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r.status, "failed", JSON.stringify(r));
      assert.match(r.reason ?? "", /重なりの確認に失敗しました/);
      assert.equal(r.calls, 2);
      assert.equal(r.added.length, 0);
      assert.equal(r.pendingAfter, GOOD.length);
      assert.equal(r.unusedAfter, 0, "確かめていないテーマは数えない");
      assert.equal(s.pool()!.topics.length, GOOD.length, "案は確認待ちとして一覧に残す");
      assert.ok(s.pool()!.topics.every((t) => !t.reviewedAt));
      noLocks(s.ops);
      s.fake.state.reviewFail = false;
      const r2 = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r2.status, "added", JSON.stringify(r2));
      assert.equal(r2.added.length, 0, "2 回目の案は無い");
      assert.deepEqual(r2.approved.map((t) => t.slug), GOOD.map((g) => g.slug), "確認待ちのテーマを確かめて使えるようにする");
      assert.equal(r2.unusedAfter, GOOD.length);
      assert.equal(r2.pendingAfter, 0);
      noLocks(s.ops);
      ok("重なりの確認が失敗した回は、案を確認待ちのまま残し（記事には使わない）、次の補充の回で確かめる");
    }

    // 7. テーマ生成の失敗
    {
      const s = setup(allUsed);
      s.fake.state.topicsFail = true;
      const r = await runTopicsSlot({ store: s.store(), client: s.fake.client, log: quiet });
      assert.equal(r.status, "failed");
      assert.match(r.reason ?? "", /偽のテーマ生成の失敗/);
      assert.match(r.record ?? "", /-topics-failed\.json$/);
      assert.equal(s.fake.state.reviewCalls, 0, "案が無ければ確認も呼ばない");
      assert.equal(s.pool(), null);
      noLocks(s.ops);
      // 記事の回：テーマが1つも残っておらず、その場の補充も失敗 → 記事は置かない
      const p = await s.post("main");
      assert.equal(p.status, "failed", JSON.stringify(p));
      assert.match(p.reason ?? "", /書けるテーマがありません/);
      assert.equal(p.replenish?.status, "failed");
      assert.equal(s.todays().length, 0, "記事を置いていない");
      assert.equal(s.fake.state.articleCalls, 0, "本文は書かせていない");
      assert.equal(s.records("topics").length, 2, "毎朝の回とその場の補充の、2つの記録");
      noLocks(s.ops);
      noDrafts(s.ops);
      ok(`テーマ生成の失敗は failed の記録だけ（記事は置かない・鍵は残らない。記事の回の理由「${p.reason?.slice(0, 40)}…」）`);
    }

    // 8. テーマが1つも残っていない記事の回は、その場で1回だけ補充して書く
    {
      const s = setup(allUsed);
      s.fake.state.candidates = () => GOOD;
      const p = await s.post("main");
      assert.equal(p.status, "published", JSON.stringify(p));
      assert.equal(p.topicSource, "auto");
      assert.equal(p.replenish?.status, "added");
      assert.equal(p.replenish?.added, GOOD.length);
      assert.equal(s.fake.state.topicCalls, 1, "その場の補充は案を出す1回だけ");
      assert.equal(s.fake.state.reviewCalls, 1, "＋重なりの確認1回");
      assert.equal(s.pool()!.topics.length, GOOD.length, "補充したテーマは一覧に残る（次の日から使う）");
      const rec = s.readJson(p.replenish!.record!);
      assert.equal(rec.trigger, "inline");
      noLocks(s.ops);

      // 一覧が壊れていても、その回は通った案で書ける（一覧は書き換えない）
      const s2 = setup(allUsed);
      s2.fake.state.candidates = () => GOOD;
      s2.ops.files.set(TOPICS_AUTO_PATH, { body: "not json", etag: '"x"', uploadedAt: new Date().toISOString() });
      const p2 = await s2.post("main");
      assert.equal(p2.status, "published", JSON.stringify(p2));
      assert.equal(p2.topicSource, "auto");
      assert.equal(p2.replenish?.status, "failed");
      assert.match(p2.replenish?.reason ?? "", /一覧に書けませんでした/);
      assert.equal(s2.ops.files.get(TOPICS_AUTO_PATH)!.body, "not json");
      noLocks(s2.ops);
      ok("テーマが残っていない記事の回は、その場で1回だけ補充して公開する（一覧が壊れていても、その回は書ける）");
    }

    // 9. 検査に落ちた記事は公開も下書きもせず、別のテーマで書き直す
    {
      const s = setup(fewUsed);
      const truncated: FakeReply = { text: ARTICLE, stop_reason: "max_tokens" }; // 長さは足りているが、上限で切れた
      s.fake.state.articles = [truncated];
      const r = await s.post("main");
      assert.equal(r.status, "published", JSON.stringify(r));
      assert.equal(r.failedAttempts?.length, 1);
      assert.match(r.failedAttempts![0].problems.join(), /max_tokens/);
      assert.equal(r.failedAttempts![0].article, ARTICLE.trim(), "落ちた記事の本文は実行の記録にだけ残す");
      assert.notEqual(r.failedAttempts![0].slug, r.slug, "別のテーマで書き直した");
      assert.equal(s.todays().length, 1);
      assert.ok(s.fake.state.articleMaxTokens.every((m) => m === ARTICLE_MAX_TOKENS), `本文の max_tokens は ${ARTICLE_MAX_TOKENS}`);
      noLocks(s.ops);
      noDrafts(s.ops);
      ok(`途中で切れた記事（stop_reason: max_tokens）は公開せず、同じ回で別のテーマ（${r.slug}）で書き直す`);

      // 3 テーマとも落ちた → 何も置かない。予備の回は、その日に落ちたテーマを使わない
      s.clearToday();
      s.fake.state.articles = [
        { text: "", stop_reason: "refusal" },
        { text: ARTICLE.slice(0, 1200), stop_reason: "max_tokens" },
        { text: ARTICLE.slice(0, 600), stop_reason: "end_turn" },
      ];
      const f = await s.post("main");
      assert.equal(f.status, "failed", JSON.stringify(f));
      assert.equal(f.failedAttempts?.length, 3, "最大 3 テーマ");
      assert.match(f.reason ?? "", /3 本/);
      assert.equal(s.todays().length, 0, "公開もしない");
      noLocks(s.ops);
      noDrafts(s.ops);
      const failedSlugs = new Set([...f.failedAttempts!.map((a) => a.slug), ...r.failedAttempts!.map((a) => a.slug)]);
      assert.deepEqual(await s.store().failedTopicsToday(today), failedSlugs, "実行の記録から、その日に落ちたテーマが分かる");
      const b = await s.post("backup");
      assert.equal(b.status, "published", JSON.stringify(b));
      assert.ok(!failedSlugs.has(b.slug!), "予備の回は、その日に落ちたテーマを使わない");
      // 前の日までに落ちたテーマは、ほかに書けるテーマがあるあいだは後回し
      const s9 = setup(fewUsed);
      const first = pickTopic(ALL_USED.slice(0, 3), [], new Set(), today)!;
      const yesterday = todayStr(new Date(Date.now() - 86_400_000));
      await s9.ops.create(runPath(yesterday, "105000", "main", "failed", first.slug), JSON.stringify({ failedAttempts: [{ slug: first.slug, title: first.title, problems: ["試験"] }] }), "application/json");
      const p9 = await s9.post("main");
      assert.equal(p9.status, "published", JSON.stringify(p9));
      assert.notEqual(p9.slug, first.slug, "きのう落ちたテーマは後回し");
      // それしか残っていなければ、書く
      const onlyFirst = content(ALL_USED.filter((x) => x.slug !== first.slug));
      const s10 = setup(onlyFirst);
      await s10.ops.create(runPath(yesterday, "105000", "main", "failed", first.slug), JSON.stringify({ failedAttempts: [{ slug: first.slug, title: first.title, problems: ["試験"] }] }), "application/json");
      const p10 = await s10.post("main");
      assert.equal(p10.slug, first.slug, "ほかに無ければ、落ちたテーマをもう一度書く（補充で Claude を呼ぶより先）");
      assert.equal(s10.fake.state.topicCalls, 0);
      const recent = await s.store().recentFailedTopics(14);
      assert.ok(recent.some((x) => x.slug === f.failedAttempts![0].slug && x.problems.length > 0), "最近落ちたテーマ（テーマを考えるときに避ける）");
      ok(`3 テーマとも落ちた回は何も置かない（${f.failedAttempts!.map((a) => a.problems[0].slice(0, 12)).join("／")}）。予備の回は別のテーマ（${b.slug}）で公開`);

      // 残り時間が足りなければ、次のテーマを始めない
      s.clearToday();
      s.fake.state.articles = [{ text: ARTICLE, stop_reason: "max_tokens" }];
      const t: RunResult = await s.post("main", 60_000);
      assert.equal(t.status, "failed");
      assert.equal(t.failedAttempts?.length, 1, "経過＋いちばん長い1本×1.3＋60秒が締め切りを超えるので、2 本目を始めない");
      assert.equal(s.todays().length, 0);
      noLocks(s.ops);
      ok("残り時間が足りなければ、次のテーマを始めない（経過＋いちばん長い1本×1.3＋60秒）");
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
