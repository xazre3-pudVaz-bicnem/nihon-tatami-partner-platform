import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { after } from "next/server";
import { getAllPosts, getUsedCategories } from "@/lib/blog";
import { BLOB_TAG, isBlobConfigured, jstTime, runPath, vercelBlobOps } from "@/lib/blog-blob";
import { MODEL, SITE, runDailyPost, todayStr, type RunResult } from "@/lib/daily-post";
import { REVIEW_MODEL, TOPICS_MODEL, emptyUsage } from "@/lib/daily-post-claude";
import { BlobStore } from "@/lib/daily-post-store";
import { MIN_UNUSED_TOPICS, runTopicsSlot, type TopicsRunResult } from "@/lib/daily-post-topics";
import { verifyPublishedPage, type PageCheck } from "@/lib/daily-post-verify";
import { pingIndexNow } from "@/lib/indexnow";
import { warmPages } from "@/lib/warm-pages";

/**
 * 毎日1本のブログ記事の自動投稿（Vercel Cron：vercel.json の crons。2026-12-26 から。手本は同じ運営者の cypress）。
 *
 *   毎朝 07:35（日本時間）GET /api/cron/daily-post?slot=topics … テーマの補充（lib/daily-post-topics.ts）。未使用のテーマが 30 件を
 *                                                                切っていれば Claude に考えさせて足す。30 件以上なら Claude を呼ばない
 *   毎朝 10:50            GET /api/cron/daily-post             … テーマを選ぶ → 書く → 本文の検査 → 説明文 → Vercel Blob に保存 → サイトを描き直す（ISR）
 *                                                                検査に落ちた記事は公開も下書きもせず、別のテーマで書き直す（最大 3 テーマ）
 *   予備 15:50            GET /api/cron/daily-post?slot=backup … その日の記事が無ければ書く（朝に落ちたテーマは使わない）。
 *                                                                あれば本番のページで公開を確かめる（ずれていれば描き直しをもう一度指示する）
 *
 * 認証：Authorization: Bearer CRON_SECRET（Vercel Cron が自動で付ける）。手で動かすとき：`vercel crons run /api/cron/daily-post`
 * 失敗しても Vercel は再試行しない → 予備の回。関数の上限：チームは Pro（Fluid compute）＝ 800 秒。Claude の呼び出しは 560 秒までに収める。
 * 毎回の結果は Vercel Blob の blog/runs/<日付>/<時刻>-<回>-<結果>[-<slug>].json に残す（検査に落ちた記事の本文も、ここにだけ残す）。
 * ログは Vercel の Logs で "blog.daily"・"blog.topics" を検索。くわしくは docs/BLOG.md
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 800;

/** Claude の呼び出しを始めてよい時間（関数の上限 800 秒から、保存・記録・余裕の分を引く） */
const BUDGET_MS = 560_000;

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const got = Buffer.from(req.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * サイトを描き直す（応答を返したあとに効く）。記事の一覧のキャッシュ（BLOB_TAG）と、記事が出るページだけ
 * （トップの新着・ブログの一覧・カテゴリ・記事の「関連記事」）。案内のページ（工事・お悩み・エリアなど）は記事を出さないので描き直さない。
 * sitemap.xml は revalidatePath では描き直せない（app/sitemap.ts）→ 中身を BLOB_TAG のキャッシュに置いているので、
 * 上の revalidateTag(BLOB_TAG) で新しい記事が載る
 */
function refreshSite() {
  revalidateTag(BLOB_TAG, { expire: 0 });
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/blog/category/[category]", "page");
}

/**
 * 描き直したページを、応答を返したあとに一度ずつ開いておく（最初に開いた方を待たせない。結果は Logs の "site.warm"）。
 * 新しい記事が出たときは、そのあとで Bing などへ URL を知らせる（lib/indexnow.ts。結果は Logs の "indexnow"）
 */
async function warmSite(slug?: string) {
  if (process.env.VERCEL_ENV !== "production") return;
  try {
    const [posts, categories] = await Promise.all([getAllPosts(), getUsedCategories()]);
    const paths = ["/", "/blog", ...(slug ? [`/blog/${slug}`] : []), ...categories.map((c) => `/blog/category/${c.slug}`), ...posts.map((p) => `/blog/${p.slug}`)];
    console.log(JSON.stringify({ evt: "site.warm", ...(await warmPages(SITE.url, paths)) }));
    if (slug) console.log(JSON.stringify({ evt: "indexnow", ...(await pingIndexNow(SITE.url, [`/blog/${slug}`, "/blog"])) }));
  } catch (e) {
    console.warn("[site.warm] 描き直したページを先に開けませんでした", e);
  }
}

/** 実行の記録を Blob に残す（失敗しても本体は止めない）。検査に落ちた記事の本文も残す */
async function recordRun(slot: string, result: RunResult, check?: PageCheck) {
  if (!isBlobConfigured()) return;
  const now = new Date();
  const body = { at: now.toISOString(), slot, ...result, check };
  await vercelBlobOps()
    .create(runPath(todayStr(now), jstTime(now), slot, result.status, result.slug), JSON.stringify(body, null, 2), "application/json")
    .catch((e) => console.warn("[blog] 実行の記録を残せませんでした", e));
}

/** ログと応答に出す形（検査に落ちた記事の本文は除く。本文は Blob の実行の記録にだけ残す） */
function summary(result: RunResult) {
  if (!result.failedAttempts) return result;
  return { ...result, failedAttempts: result.failedAttempts.map(({ article, ...rest }) => ({ ...rest, articleChars: article.length })) };
}

/** テーマの補充の回（?slot=topics） */
async function topicsSlot(started: number) {
  let result: TopicsRunResult;
  if (!isBlobConfigured()) {
    result = {
      status: "failed",
      reason: "BLOB_READ_WRITE_TOKEN が設定されていません（テーマの一覧の置き場所が無い）",
      trigger: "cron",
      date: todayStr(),
      threshold: MIN_UNUSED_TOPICS,
      unusedBefore: 0,
      unusedAfter: 0,
      calls: 0,
      added: [],
      rejected: [],
      approved: [],
      retired: [],
      pendingAfter: 0,
      model: TOPICS_MODEL,
      reviewModel: REVIEW_MODEL,
      usage: emptyUsage(),
      costUsd: 0,
      apiCalls: [],
      seconds: 0,
    };
  } else {
    result = await runTopicsSlot({ store: new BlobStore(), deadline: started + BUDGET_MS });
  }
  console.log(JSON.stringify({ evt: "blog.topics", slot: "topics", ...result }));
  return Response.json({ ok: result.status !== "failed", slot: "topics", ...result }, { status: result.status === "failed" ? 500 : 200 });
}

export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const started = Date.now();
  const url = new URL(req.url);
  const slotParam = url.searchParams.get("slot");
  if (slotParam === "topics") return topicsSlot(started);
  const slot = slotParam === "backup" ? "backup" : "main";

  let result: RunResult;
  let check: PageCheck | undefined;
  if (!isBlobConfigured()) {
    result = { status: "failed", reason: "BLOB_READ_WRITE_TOKEN が設定されていません（記事の置き場所が無い）", date: todayStr(), model: MODEL, durationMs: 0 };
  } else {
    result = await runDailyPost({ store: new BlobStore(), deadline: started + BUDGET_MS });
    if (result.status === "published") {
      refreshSite();
      after(() => warmSite(result.slug));
    } else if (result.status === "skipped") {
      // その日の記事がある回：本番のページで公開を確かめる。出ていなければ、描き直しをもう一度指示する
      const today = await new BlobStore().todaysPost(result.date).catch(() => null);
      if (today?.title) {
        check = await verifyPublishedPage(SITE.url, today.slug, today.title);
        if (!check.ok) {
          refreshSite();
          console.error(JSON.stringify({ evt: "blog.verify", ...check }));
        }
      }
    }
  }
  await recordRun(slot, result, check);
  console.log(JSON.stringify({ evt: "blog.daily", slot, ...summary(result), check }));

  return Response.json(
    { ok: result.status !== "failed" && (check?.ok ?? true), slot, ...summary(result), check },
    { status: result.status === "failed" ? 500 : 200 },
  );
}
