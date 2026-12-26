# ブログの自動投稿

畳・襖・障子・和室の記事を、1日1本書いて /blog に出す仕組み。2026-12-26 から、Vercel の中で完結する
（それまでの GitHub Actions の方式は 2026-10-16 から失敗し続け、定時の実行も止まっていた）。
作りは同じ運営者のサイト cypress の `docs/BLOG_AUTOMATION.md` と同じ。要求の形・モデル・検査の考え方の理由は、そちらにくわしい。

## 流れ

| 時刻（日本時間） | 呼ぶ所（`vercel.json` の crons は UTC） | すること |
| --- | --- | --- |
| 07:35 | `/api/cron/daily-post?slot=topics` | テーマの補充。今日書けるテーマが 30 件以上なら Claude を呼ばない |
| 10:50 | `/api/cron/daily-post` | テーマを選ぶ → 書く → 検査 → 説明文 → Vercel Blob に置く → サイトを描き直す |
| 15:50 | `/api/cron/daily-post?slot=backup` | その日の記事が無ければ書く。あれば、本番のページで公開を確かめる |

- 記事の置き場所は Vercel Blob の `blog/posts/<日付>/<slug>.md`（`content/blog` と同じ前付けつきの Markdown）。push も再デプロイも要らない
- サイトは `lib/blog.ts` が `content/blog`（2026-10-15 までの記事）と Blob の記事を合わせて出す。同じ slug は `content/blog` を優先する
- 一覧・カテゴリ・記事・トップの新着は、公開のたびに描き直す（合図が届かなくても1時間）。`sitemap.xml` は要求ごとに作る（`app/sitemap.ts` の説明）
- Blob を読めないとき（手元・障害）は `content/blog` の記事だけで表示し、1分で描き直す
- 検査に落ちた記事は、公開も下書きもしない。同じ回の中で別のテーマで書き直す（3テーマまで）。最近14日に落ちたテーマは後回しにする
- 同じ日に2本は出ない（鍵 `blog/locks/<日付>.json` と、保存の直前の確認）
- 公開したあと、描き直したページを一度ずつ開いておき（Logs の `site.warm`）、記事の URL を IndexNow で Bing などへ知らせる（`lib/indexnow.ts`。Logs の `indexnow`）。
  固定ページを直したときは、本番に出たあとで `npx tsx scripts/indexnow.ts /price /area` のように手で送る（指定なしはサイトマップの全ページ。Git Bash では先頭に
  `MSYS_NO_PATHCONV=1`）。登録したばかりの鍵は、確認が済むまで 403 が返るので、時間をおいて送り直す。Google は IndexNow を使わない

## テーマ

- 用意したテーマ：`lib/daily-post-curated.ts`（検索意図・要点・つなぐページつき）。カテゴリが続かないように、季節のものから先に選ぶ
- 使い切ったら、Claude が考えて検査を通ったテーマ（Blob の `blog/state/topics-auto.json`）を古い順に使う。検査は
  `lib/daily-post-topics.ts`（題名の近さ・検索語・禁止の語）と、既存のページと検索意図が同じでないかの Claude の確認
- 固定ページが受け持つ検索語は `lib/daily-post-owned.ts`。**固定ページやコラムを足したら、ここにも足す**
- 季節の見張り：`lib/season-guard.ts`。季節の14日前より前は選ばない（外さずに待つ）

## 記事に書かないこと

`lib/daily-post-check.ts` が機械で止める：金額、公的な制度・法令・統計、施工の実績・件数・満足度・創業年・資格・保証、お客様の声、
施工した話のような書き方、「最安」「No.1」「絶対」「100%」などの表現、埼玉・旧店名、文字化け、決めたページ以外へのリンク。
金額を書かないのは、料金（`data/prices.ts`）を直しても、公開済みの記事は変わらないため。記事からは料金ページへ案内する。

## 手で動かす・記録を見る・止める

- 動かす：Vercel のプロジェクトにつないだフォルダで `vercel crons run /api/cron/daily-post`（Git Bash では前に `MSYS_NO_PATHCONV=1`）。
  その日の記事がすでにあれば、公開の確認だけをする
- 記録：Vercel の Storage → このプロジェクトの Blob → `blog/runs/<日付>/<時刻>-<回>-<結果>.json`（失敗の理由・落ちた記事の本文・費用の目安）。
  ログは Vercel の Logs で `blog.daily`・`blog.topics` を検索
- 止める：Vercel の Settings → Cron Jobs で無効にする。または `vercel.json` の `crons` を消して公開し直す
- 記事を消す：Blob の `blog/posts/<日付>/<slug>.md` を消す。1時間以内に一覧から消える（すぐ消すなら再デプロイ）。
  書き直すときは、中身を `content/blog/<日付>-<slug>.md` に置いて直す（Git の側が優先される）
- 環境変数（Vercel の Production）：`ANTHROPIC_API_KEY`・`CRON_SECRET`・`BLOB_READ_WRITE_TOKEN`。どれかが無いと書かない

`content/blog` は、ページを描き直す関数にも同梱する（`next.config.ts` の `outputFileTracingIncludes`）。外れると、自動投稿は書かずに失敗し、
ブログのページは前の表示のまま新しくならない。

## 予備：GitHub の方式（使っていない）

`.github/workflows/daily-blog.yml` は、手で動かして `legacy` に `yes` と入れたときだけ、`content/blog` に書いて push する。
Vercel Cron を止めたときだけ使う。Blob の記事を見ないので、先に Blob の記事を `content/blog` に移しておく。

## 試験（外部に何も送らない。Claude も Blob も偽物）

```bash
npx tsx scripts/test-daily-post-blob.ts     # 公開・二重投稿の防止・鍵・失敗・読み出し・入口の認証と時刻
npx tsx scripts/test-daily-post-topics.ts   # 用意したテーマの重なり・補充・書き直し（SHOW=1 で題名の近さと、選ばれる順番）
npx tsx scripts/test-daily-post-check.ts    # 記事に書かないこと・つなぐページの実在
npx tsx scripts/test-daily-post-models.ts   # Claude への要求の形・安全網・費用の目安
npx tsx scripts/test-season-guard.ts        # 季節の見張り
```
