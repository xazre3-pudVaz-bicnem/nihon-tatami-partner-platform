/**
 * 毎日の自動投稿（Vercel Cron ＋ Vercel Blob。2026-12-26 から）の試験。外部に何も送らない（Claude も Blob も偽物）。
 *   npx tsx scripts/test-daily-post-blob.ts
 * 偽の Claude（下の fakeClient）と、メモリーの中の Blob（lib/blog-blob.ts の memoryBlobOps）で、本物の流れ
 * （lib/daily-post.ts の runDailyPost → lib/daily-post-store.ts の BlobStore）を動かす。content/blog は試験用の仮の記事を使う。
 * 確かめること：
 *   1. 記事は Blob の blog/posts/<日付>/<slug>.md になる（content/blog と同じ前付け）。サイトの読み方で読める。鍵は残らない
 *   2. 同じ日の2回目は何もしない（Claude を呼ばない）。その日の記事を見つけられる（予備の回の公開の確認に使う）
 *   3. 同じ時刻に2つ動いても、公開は1本だけ（Vercel Cron は同じ回を2回呼ぶことがある）
 *   4. 実行中の鍵があれば何もしない／15分より古い鍵は引き継いで公開する
 *   5. API の失敗 → 何も置かない。鍵も消す（予備の回がやり直せる）
 *   6. content/blog にその日の記事があれば何もしない（GitHub の方式と二重にしない）
 *   7. テーマは content/blog・Blob のどちらかで使ったものを選ばない
 *   8. content/blog を読めない（関数に同梱されていない）ときは書かない
 *   9. GitHub の方式（FileStore）は content/blog/<日付>-<slug>.md に同じ形の記事を書く
 *  10. サイトの読み出し（lib/blog.ts）：Git と Blob の記事を日付順に合わせる（同じ slug は Git を優先）。Blob を読めない・1本だけ読めない・
 *      形が崩れているときも、Git の記事だけ（読めた記事だけ）で壊れない。見つからない slug は、Blob を読めないあいだは 404 と決めない
 *  11. 入口（app/api/cron/daily-post）は CRON_SECRET が無い・違うと 401。Blob につないでいなければ何も書かずに失敗を返す。
 *      vercel.json の時刻は3つで、GitHub Actions の定時の実行は無い
 * テーマの補充・検査に落ちた記事の書き直しは scripts/test-daily-post-topics.ts。偽の Claude は scripts/daily-post-test-helpers.ts
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { LOCKS_PREFIX, POSTS_PREFIX, lockPath, memoryBlobOps, parseRunPath, runPath } from "../lib/blog-blob";
import { getAllPosts, getPostBySlug, getUsedCategories, mergePosts, published, readBlobPosts, readLocalPosts, type BlogPost } from "../lib/blog";
import { TOPICS, runDailyPost, todayStr } from "../lib/daily-post";
import { BlobStore, LOCK_STALE_MS } from "../lib/daily-post-store";
import { FileStore } from "./daily-post-file-store";
import { ARTICLE, fakeClient, localPostsIn, makeContentDir } from "./daily-post-test-helpers";

/** 試験用の content/blog（実際の記事に頼らない。題名は「既存の記事 <slug>」） */
function makeContent() {
  const post = (i: number) => ({ slug: TOPICS[i].slug, title: `既存の記事 ${TOPICS[i].slug}`, category: TOPICS[i].category });
  return makeContentDir([post(0), post(1), post(2)]);
}

async function main() {
  delete process.env.BLOB_READ_WRITE_TOKEN;
  delete process.env.BLOB_STORE_ID;
  const { dir, root } = makeContent();
  const ops = memoryBlobOps();
  const store = () => new BlobStore(ops, localPostsIn(dir));
  const fake = fakeClient();
  const run = () => runDailyPost({ store: store(), client: fake.client, deadline: Date.now() + 60_000, log: () => {} });
  const results: string[] = [];
  const ok = (name: string) => results.push(`✓ ${name}`);
  const today = todayStr();
  const posts = () => [...ops.files.keys()].filter((p) => p.startsWith(POSTS_PREFIX));
  const todays = () => posts().filter((p) => p.startsWith(`${POSTS_PREFIX}${today}/`));
  const locks = () => [...ops.files.keys()].filter((p) => p.startsWith(LOCKS_PREFIX));
  const clearToday = () => todays().forEach((p) => ops.files.delete(p));
  const used = new Set([TOPICS[0].slug, TOPICS[1].slug, TOPICS[2].slug]);

  try {
    // 1. 公開
    const r1 = await run();
    assert.equal(r1.status, "published", JSON.stringify(r1));
    assert.deepEqual(todays(), [`${POSTS_PREFIX}${today}/${r1.slug}.md`], "Blob に記事が1本だけ（日付のフォルダの下）");
    assert.deepEqual(locks(), [], "鍵は消えている");
    assert.ok(!used.has(r1.slug!), "使ったテーマを選ばない（content/blog）");
    const md = ops.files.get(todays()[0])!.body;
    const { data, content } = matter(md);
    assert.deepEqual(Object.keys(data), ["title", "slug", "description", "date", "category", "tags"], "content/blog と同じ前付け");
    assert.equal(data.date, today);
    assert.equal(data.slug, r1.slug);
    assert.equal(content.trim(), ARTICLE.trim());
    assert.ok(TOPICS.some((t) => t.slug === r1.slug && t.category === data.category), "カテゴリは日本語の名前");
    const read = await readBlobPosts(await ops.list(POSTS_PREFIX), (e) => ops.read(e.pathname));
    assert.equal(read.ok, true);
    assert.equal(read.posts.length, 1);
    assert.equal(read.posts[0].slug, r1.slug);
    assert.equal(read.posts[0].title, r1.title);
    assert.equal(read.posts[0].date, today);
    ok(`記事は Blob の記事になり、サイトの読み方で読める（${todays()[0]}）`);

    // 2. 同じ日の2回目
    const calls = fake.state.calls;
    const r2 = await run();
    assert.equal(r2.status, "skipped");
    assert.equal(fake.state.calls, calls, "Claude を呼んでいない");
    const found = await store().todaysPost(today);
    assert.equal(found?.slug, r1.slug);
    assert.equal(found?.title, r1.title, "題名も読める（予備の回が本番の h1 と比べる）");
    ok(`同じ日の2回目は何もしない（${r2.reason}）・その日の記事を見つけられる`);

    // 3. 同時に2つ
    clearToday();
    const [a, b] = await Promise.all([run(), run()]);
    assert.deepEqual([a.status, b.status].sort(), ["published", "skipped"], `同時に2つ動いても公開は1本：${a.status}/${b.status}`);
    assert.equal(todays().length, 1);
    assert.deepEqual(locks(), []);
    ok(`同じ時刻に2つ動いても公開は1本（もう1つは「${(a.status === "skipped" ? a : b).reason}」）`);

    // 4. 実行中の鍵／古い鍵
    clearToday();
    await ops.create(lockPath(today), JSON.stringify({ runId: "other", startedAt: new Date().toISOString() }), "application/json");
    const c4 = fake.state.calls;
    const r4a = await run();
    assert.equal(r4a.status, "skipped");
    assert.match(r4a.reason ?? "", /ほかで動いています/);
    assert.equal(fake.state.calls, c4, "Claude を呼んでいない");
    ops.age(lockPath(today), LOCK_STALE_MS + 60_000);
    const r4b = await run();
    assert.equal(r4b.status, "published", JSON.stringify(r4b));
    assert.deepEqual(locks(), [], "引き継いだ鍵も消える");
    ok("実行中の鍵があれば何もしない／15分より古い鍵は引き継いで公開する");

    // 5. API の失敗
    clearToday();
    fake.state.fail = true;
    const r5 = await run();
    fake.state.fail = false;
    assert.equal(r5.status, "failed");
    assert.match(r5.reason ?? "", /偽の API の失敗/);
    assert.equal(todays().length, 0, "記事を置いていない");
    assert.deepEqual(locks(), [], "鍵を消している（予備の回がやり直せる）");
    assert.ok(r5.slug, "どのテーマで落ちたかを返す（実行の記録の名前に使う）");
    ok(`API の失敗は何も置かず、鍵も消す（${r5.reason}）`);

    // 6. content/blog にその日の記事
    const gitToday = path.join(dir, `${today}-git-post.md`);
    fs.writeFileSync(gitToday, matter.stringify("本文\n", { title: "Git の記事", slug: "git-post", description: "x", date: today, category: "畳のお手入れ", tags: [] }));
    const c6 = fake.state.calls;
    const r6 = await run();
    assert.equal(r6.status, "skipped");
    assert.equal(fake.state.calls, c6);
    assert.equal((await store().todaysPost(today))?.source, "local");
    fs.rmSync(gitToday);
    ok("content/blog にその日の記事があれば何もしない（GitHub の方式と二重にしない）");

    // 7. Blob の記事のテーマも選ばない（前の日の Blob の記事）
    const next = await run();
    assert.equal(next.status, "published");
    // 今日の記事を「前の日の Blob の記事」に置き換える（中身はそのまま）
    const body7 = ops.files.get(`${POSTS_PREFIX}${today}/${next.slug}.md`)?.body;
    assert.ok(body7, "公開した記事を読める");
    clearToday();
    await ops.create(`${POSTS_PREFIX}2026-01-05/${next.slug}.md`, body7, "text/markdown");
    const r7 = await run();
    assert.equal(r7.status, "published");
    assert.notEqual(r7.slug, next.slug, "Blob の記事で使ったテーマを選ばない");
    assert.equal(todays().length, 1, "前の日の Blob の記事は「今日の記事」に数えない");
    ok(`Blob の記事のテーマは選ばない（${next.slug} の次は ${r7.slug}）`);

    // 8. content/blog を読めないときは書かない
    clearToday();
    const r8 = await runDailyPost({ store: new BlobStore(ops, () => []), client: fake.client, log: () => {} });
    assert.equal(r8.status, "failed");
    assert.match(r8.reason ?? "", /content\/blog/);
    assert.equal(todays().length, 0);
    assert.deepEqual(locks(), []);
    ok("content/blog を読めないときは書かない（重複記事を作らない）");

    // 9. GitHub の方式（FileStore）
    const fileRun = await runDailyPost({ store: new FileStore(dir), client: fake.client, log: () => {} });
    assert.equal(fileRun.status, "published");
    const written = path.join(dir, `${today}-${fileRun.slug}.md`);
    assert.ok(fs.existsSync(written), "content/blog/<日付>-<slug>.md");
    assert.deepEqual(Object.keys(matter(fs.readFileSync(written, "utf8")).data), ["title", "slug", "description", "date", "category", "tags"]);
    const again = await runDailyPost({ store: new FileStore(dir), client: fake.client, log: () => {} });
    assert.equal(again.status, "skipped", "同じ日の2回目は書かない");
    ok(`GitHub の方式は content/blog に同じ形で書く（${path.basename(written)}）`);

    // 実行の記録の名前
    assert.deepEqual(parseRunPath(runPath(today, "100012", "main", "published", "furniture-leg-marks-on-tatami")), { date: today, time: "100012", slot: "main", status: "published", topicId: "furniture-leg-marks-on-tatami" });
    assert.equal(runPath(today, "150001", "backup", "skipped"), `blog/runs/${today}/150001-backup-skipped.json`);
    assert.deepEqual(parseRunPath(runPath(today, "150001", "backup", "skipped")), { date: today, time: "150001", slot: "backup", status: "skipped", topicId: undefined });
    assert.equal(parseRunPath(`blog/posts/${today}/x.md`), null);
    ok("実行の記録の名前（blog/runs/<日付>/<時刻>-<回>-<結果>[-<slug>].json）");

    // 10. サイトの読み出し
    const quietErrors = console.error;
    const errors: unknown[][] = [];
    console.error = (...a: unknown[]) => void errors.push(a);
    try {
      const post = (slug: string, date: string, title = slug): BlogPost => ({ slug, title, description: "", date, category: "畳のお手入れ", tags: [], content: "" });
      const merged = mergePosts([post("old", "2026-01-01"), post("same", "2026-02-01", "Git の記事")], [post("new", "2026-12-27"), post("same", "2026-12-28", "Blob の記事")]);
      assert.deepEqual(merged.map((p) => p.slug), ["new", "same", "old"], "日付の新しい順");
      assert.equal(merged[1].title, "Git の記事", "同じ slug は Git を優先");

      const m = memoryBlobOps();
      const md10 = (slug: string) => matter.stringify("本文\n", { title: `題名 ${slug}`, slug, description: "説明", date: "2026-12-27", category: "襖・障子", tags: ["襖"] });
      await m.create(`${POSTS_PREFIX}2026-12-27/good-one.md`, md10("good-one"), "text/markdown");
      await m.create(`${POSTS_PREFIX}2026-12-28/bad-read.md`, md10("bad-read"), "text/markdown");
      await m.create(`${POSTS_PREFIX}2026-12-29/broken.md`, "---\ntitle: [壊れた\n---\n本文", "text/markdown");
      const partial = await readBlobPosts(await m.list(POSTS_PREFIX), async (e) => {
        if (e.pathname.includes("bad-read")) throw new Error("偽の通信の失敗");
        return m.read(e.pathname);
      });
      assert.deepEqual(partial.posts.map((p) => p.slug), ["good-one"], "読めない記事・形の崩れた記事だけ外す");
      assert.equal(partial.ok, false, "読めなかった記事があることを伝える（1分で描き直す）");

      // Blob につないでいない（手元）：Git の記事だけ
      const files = readLocalPosts();
      assert.ok(files.length >= 80, `content/blog の記事（${files.length} 本）`);
      const git = published(files);
      assert.ok(git.length > 0 && git.length < files.length, `ほかのページにまとめた記事は出さない（出すのは ${git.length} 本。lib/merged-pages.ts）`);
      const hidden = files.find((p) => !git.includes(p))!;
      assert.equal(await getPostBySlug(hidden.slug), null, "まとめた記事は、記事としては開かない（next.config.ts が残した側へ転送する）");
      assert.equal((await getAllPosts()).length, git.length);
      assert.equal(await getPostBySlug("no-such-post"), null, "無い記事は 404");
      assert.equal(errors.length, 2, "つないでいないだけなら、エラーを残さない（上の2本の分だけ）");

      // Blob を読めない（試験では Next.js のキャッシュが無く、必ず失敗する。通信はしない）：Git の記事だけで表示する
      process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_dummy";
      const all = await getAllPosts();
      assert.equal(all.length, git.length, "Git の記事は全部出る");
      assert.ok(all.every((p, i) => i === 0 || all[i - 1].date >= p.date), "日付の新しい順");
      assert.deepEqual((await getUsedCategories()).reduce((sum, c) => sum + c.count, 0), git.length, "どの記事も、どれかのカテゴリに入る");
      assert.equal((await getPostBySlug(git[0].slug))?.title, git[0].title, "Git の記事は開ける");
      await assert.rejects(() => getPostBySlug("no-such-post"), /確かめられません/, "見つからない slug を 404 と決めない（公開済みの記事を消さない）");
      assert.ok(errors.length > 2, "読めなかったことをログに残す");
      ok(`サイトの読み出し：Git ${files.length} 本のうち、ほかのページにまとめていない ${git.length} 本に Blob の記事を日付順で合わせ、Blob を読めないときは Git の記事だけで壊れない`);
    } finally {
      console.error = quietErrors;
      delete process.env.BLOB_READ_WRITE_TOKEN;
    }

    // 11. 入口と時刻
    const { GET } = await import("../app/api/cron/daily-post/route");
    const call = (auth?: string, q = "") => GET(new Request(`https://example.com/api/cron/daily-post${q}`, { headers: auth ? { authorization: auth } : {} }));
    delete process.env.CRON_SECRET;
    assert.equal((await call("Bearer ")).status, 401, "CRON_SECRET が無ければ、だれも動かせない");
    process.env.CRON_SECRET = "test-secret";
    assert.equal((await call()).status, 401);
    assert.equal((await call("Bearer wrong-value")).status, 401);
    const log = console.log;
    console.log = () => {};
    try {
      for (const q of ["", "?slot=backup", "?slot=topics"]) {
        const res = await call("Bearer test-secret", q);
        assert.equal(res.status, 500, q);
        assert.match(((await res.json()) as { reason: string }).reason, /BLOB_READ_WRITE_TOKEN/, "Blob につないでいなければ、何も書かずに理由を返す");
      }
    } finally {
      console.log = log;
      delete process.env.CRON_SECRET;
    }
    const crons = (JSON.parse(fs.readFileSync("vercel.json", "utf8")) as { crons: { path: string; schedule: string }[] }).crons;
    assert.deepEqual(crons.map((c) => `${c.path} ${c.schedule}`), ["/api/cron/daily-post?slot=topics 35 22 * * *", "/api/cron/daily-post 50 1 * * *", "/api/cron/daily-post?slot=backup 50 6 * * *"]);
    const workflow = fs.readFileSync(".github/workflows/daily-blog.yml", "utf8").replace(/^\s*#.*$/gm, "");
    assert.doesNotMatch(workflow, /schedule:|cron:/, "GitHub Actions の定時の実行は無い");
    assert.match(workflow, /inputs\.legacy == .yes./);
    ok("入口は CRON_SECRET が無い・違うと 401。Blob につないでいなければ何も書かない。時刻は 07:35・10:50・15:50（日本時間）で、GitHub Actions の定時の実行は無い");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
  console.log(results.join("\n"));
  console.log(`\n${results.length} 件の試験に合格しました。`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
