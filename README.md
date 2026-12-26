# 葛飾畳店（https://www.tatami-partners.jp）

東京都葛飾区の畳屋のサイト。運営は株式会社サイプレス。Next.js 16（App Router）・TypeScript・Tailwind CSS v4。
main に push すると、Vercel（プロジェクト nihon-tatami-partner-platform）が自動で本番に出す。

```bash
npm run dev      # 手元で見る
npm run lint && npx tsc --noEmit && npm run build
npx tsx scripts/test-daily-post-check.ts    # ほかの試験は docs/BLOG.md
```

運営者に確かめることは [docs/TODO.md](docs/TODO.md)、毎日のブログの自動投稿は [docs/BLOG.md](docs/BLOG.md)、
2026-12-18 までの変更の記録は [docs/HISTORY.md](docs/HISTORY.md)。

## ページの構成

ほとんどのページは「案内のページ」で、文章のデータ（`lib/guide.ts` の `Guide`）を1つの枠（`components/templates/GuidePageTemplate.tsx`）で表示する。
先に答え → 費用 → くわしい説明 → 相談 → よくある質問 → 確かめた資料、の順。構造化データ・目次・費用の計算は、枠が作る。

| ページ | 文章のデータ |
| --- | --- |
| 畳の工事 `/services/*` | `data/service-guides-tatami.ts` |
| 襖・障子・網戸 `/fusuma` `/shoji` `/services/fusuma-shoji-amido` | `data/service-guides.ts` |
| 壁紙・床・和室リフォーム・店舗内装 `/interior/*` | `data/service-guides-interior.ts` |
| 原状回復 `/restoration/*` | `data/service-guides-restoration.ts` |
| 会社・施設・貸主の方 `/business/*` | `data/business-guides.ts` |
| 選び方・比較・い草 `/guide/*` `/compare/*` `/materials/igusa` | `data/guides.ts` |
| お悩み `/problems/*` | `data/problems-tatami.ts` `data/problems-fittings.ts` |
| 目的 `/purpose/*` | `data/purpose.ts` |
| コラム `/column/*` | `data/columns-tatami.ts` `data/columns-other.ts` |
| 葛飾区と、その町 `/area/katsushika` `/area/katsushika/kameari` ほか | `data/katsushika-areas.ts`（数字は `data/katsushika-facts.ts`） |
| 葛飾区の工事 `/area/katsushika/tatami-omotegae` ほか | `data/katsushika-services.ts` |
| 葛飾区の料金・急ぎ・都営とUR・介護保険 | `data/katsushika-guides.ts` |
| 対応エリア・都県・近くの7市区 `/area` `/area/tokyo` `/area/tokyo/adachi` ほか | `data/neighbour-areas.ts` |

トップ・料金・流れ・よくある質問・施工実績・会社情報・一覧のページは、`app/` に直接ある（文章は `data/home.ts` `data/faq.ts` `data/work-examples.ts` など）。

### ページを足すとき

1. **1つの検索意図は、1つのページだけが受け持つ。** 足す前に `lib/daily-post-owned.ts`（ページごとの検索語の一覧）を見て、
   同じ検索語のページがあれば、新しく作らずにそのページを直す
2. 上の表のデータに1件足す。新しいデータのファイルを作ったら `data/pages.ts` に足す（サイトマップ・自動投稿のリンク先・題名の照合が、ここから出る）。
   対応エリアのページは `data/area-pages.ts`
3. 受け持つ検索語を `lib/daily-post-owned.ts` に足す（足し忘れと重なりは、`scripts/test-daily-post-topics.ts` が見つける）

### ページをまとめる・やめるとき

残すページに、やめるページにしか無い内容を移してから、`lib/merged-pages.ts` に「古い URL → 残す URL」を1行足し、ファイルを消す
（転送・サイトマップ・ブログの本文の中のリンクに効く）。転送先が、さらに転送されないようにする。

2026-12-26 に、同じ検索意図のページと、市区の名前だけが違うページ（約2,000）をまとめた。**地域の名前だけを替えたページは、また作らない。**
市区のページを足すのは、その市区にしか当てはまらないこと（古い畳の捨て方と手数料、団地、窓口）を、公式の資料で確かめて書けるときだけ。

## 文章の決まり

- 金額は `data/prices.ts` が正（税込の目安）。文章に金額を書き写さず、`unitPrice()` `countPrice()` `sumPrice()` で出す。料金表に無い金額は書かない
- 制度・手数料・健康・体の安全に関わることは、公的な資料かメーカーの資料で確かめ、`sources` に載せ、`updatedAt` に確かめた日を書く。
  確かめられないことは書かない。できないこと・頼まなくてよいことも書く
- 書かない：施工の件数・満足度・創業年・資格・保証・「No.1」「最安」「絶対」「100%」・作ったお客様の声や施工の話・「完全防水」「ダニが出ない」のような効果の言い切り
- 写真は、`/images/nihon-tatami/jisseki/` だけが実際の現場。ほかはイメージなので「写真はイメージです」と出る（`image.caption` を書かなければ自動）
- 実際の現場の写真（`data/partner-works.ts`）は、施工した会社の名前と「提携施工店の施工」という札を出さない。提携の施工店の施工であることは、説明の文に書く

### 数字と制度の直しどき

| いつ | 何を | どこ |
| --- | --- | --- |
| 粗大ごみの手数料が変わったとき（松戸市は 2027年4月1日に、施設へ持ち込む手数料が変わる） | 古い畳の捨て方と手数料 | `data/neighbour-areas.ts`、葛飾区は `data/columns-other.ts` の tatami-shobun と `data/katsushika-guides.ts` |
| 毎年4月ごろ | 都営住宅の戸数（3月31日現在の一覧）、介護保険の住宅改修の手引き | `data/katsushika-facts.ts` `data/neighbour-areas.ts` `data/katsushika-guides.ts` |
| 高齢者総合相談センターの場所と電話が変わったとき | 相談先の表 | `data/katsushika-facts.ts` の `CENTERS` |
| UR・公社・都営住宅の「住まいのしおり」が改まったとき | 誰が費用を払うか | `data/katsushika-guides.ts` の publicHousing |
| い草の産地の統計が出たとき（農林水産省） | い草のページ | `data/guides.ts` |

## お問い合わせフォーム

- 画面：`components/contact/ContactForm.tsx`（必須はお名前・電話かメール・相談の種類。写真は3枚まで）。項目と選択肢は `lib/contact-fields.ts`
- 送信：`/api/contact` → `next.config.ts` の `rewrites` → 運営会社（株式会社サイプレス）のサイトの受け口 `https://www.cypress-all.co.jp/api/contact/tatami`
  （リポジトリ cypress の `lib/contact-tatami.ts`）→ info@cypress-all.co.jp。お客様がメールを書いたときは、受付の控えも送る。
  このリポジトリと Vercel プロジェクトに、メール送信の鍵は要らない
- **相談の種類の選択肢を変えるときは、両方のリポジトリを同じ文字に直す**（違うと受け口が 400 を返す）
- 本番で、正しい内容の試し送信をしない（受信先に届く）。動きは、空の内容の POST が 400 を返すことで確かめる
- フォームへのリンクは `contactHref()`（相談の種類を選んでおける）。料金の計算の結果は、sessionStorage で「くわしい内容」に入る

## 設定

- 店名・電話・メール・運営会社・メニュー：`lib/site.ts`。LINE は `SITE_LINE`（空のあいだは、どこにも出ない）
- アクセス解析（GA4）：測定 ID を Vercel の `NEXT_PUBLIC_GA_ID` に入れて公開し直すと動く（`lib/analytics.ts`）
- 自動投稿：`ANTHROPIC_API_KEY`・`CRON_SECRET`・`BLOB_READ_WRITE_TOKEN`（Vercel の Production）
- Google Search Console には `https://www.tatami-partners.jp/sitemap.xml` を送る

## 公開の前に確かめること

- `npm run lint`・`npx tsc --noEmit`・`npm run build` と、`scripts/test-*.ts` が通る
- 幅 320・360・390・1440px で、横のはみ出しと、見出しの折り返しを見る（Chrome と Safari の両方）
- リンク切れと、転送が1回で済むこと
