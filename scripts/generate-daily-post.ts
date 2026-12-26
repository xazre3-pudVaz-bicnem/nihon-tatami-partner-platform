/**
 * 【予備】毎日1記事を自動生成して content/blog/ に保存するスクリプト（GitHub の方式）。
 *
 * 本番は Vercel Cron（app/api/cron/daily-post）が書いて Vercel Blob に保存する（2026-12-26 から。GitHub Actions の方式は
 * 2026-10-16 から失敗し続け、定時の実行も止まっていた）。これは .github/workflows/daily-blog.yml を legacy=yes で手で動かしたときだけ使う
 * （Vercel Cron を止めたときだけ。2つを同時に動かさない）。
 * 処理の中身は Vercel Cron と同じ（lib/daily-post.ts）。その日の記事が content/blog にあれば何もしない。
 * Vercel Blob の記事は見ないので、動かす前に Blob の記事を content/blog に移しておく（docs/BLOG.md）。
 *
 * 実行方法: ANTHROPIC_API_KEY を渡して npx tsx scripts/generate-daily-post.ts
 */
import { runDailyPost } from "../lib/daily-post";
import { FileStore } from "./daily-post-file-store";

runDailyPost({ store: new FileStore() }).then((result) => {
  console.log(JSON.stringify({ evt: "blog.daily", ...result, failedAttempts: result.failedAttempts?.map(({ article, ...rest }) => ({ ...rest, articleChars: article.length })) }));
  if (result.status === "failed") process.exit(1);
});
