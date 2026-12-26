# 葛飾畳店 — 公開前チェックリスト & 変更履歴

**Next.js 16 + TypeScript + Tailwind CSS v4 / App Router**
ビルド: 2,628ページ静的生成・TypeScript エラーなし（2026-10-20 時点）

---

## 公開前に必ず差し替える情報

`lib/site.ts` に正式情報を設定済みです。

```ts
export const SITE_TEL   = "090-2360-0052";
export const SITE_EMAIL = "info@cypress-all.co.jp";
export const SITE_LINE  = "";  // LINE公式アカウントURL（未設定）
```

| 項目 | 状態 | 担当 |
|------|------|------|
| 正式電話番号 | ✅ 設定済み: 090-2360-0052 | |
| 正式メールアドレス | ✅ 設定済み: info@cypress-all.co.jp | |
| LINE公式URL | 未設定（取得後に site.ts を更新） | |
| 正式屋号/社名 | ✅ 運営会社 株式会社サイプレス（`lib/site.ts` の `OPERATOR`。2026-12-26） | |
| 正式所在地 | ✅ 運営会社の所在地（同上） | |
| 対応エリア | ✅ 東京都葛飾区（主対象・区内12エリア）＋1都6県のご相談 | |
| フォーム送信先 | ✅ 送信できる（下の「お問い合わせフォーム」） | |
| アクセス解析（GA4） | 未設定。測定 ID を Vercel の `NEXT_PUBLIC_GA_ID` に入れて公開し直すと動く（`lib/analytics.ts`） | |
| 電話の受付時間 | トップに 9:00〜18:00 とある（要確認） | |
| プライバシーポリシー制定日 | 2026-06-21（本番公開時に確認）| |
| 施工事例が実績か対応例か | works-detail.ts の各 status 確認 | |
| 施工実績の写真（/works の上の区画）の掲載の了承 | ✅ 了承済み（2026-12-21 に運営者から「了承もらってる」）。施工実績は 2026-12-18 に足した1件 | |
| 料金の税込/税別 | price/page.tsx 全行に税込表示済み | |

---

## 公開前チェックリスト

### 必須（情報差し替え）
- [x] lib/site.ts に正式電話番号・メール を設定済み（LINE URL は取得後に追加）
- [x] app/about/page.tsx に正式所在地・屋号を追加
- [x] Organization/LocalBusiness スキーマに正式情報を追記
- [x] フォーム送信先を実装
- [x] プライバシーポリシーの問い合わせ窓口を正式情報に更新

### SEO・構造化データ
- [ ] Google Search Console にサイトを登録
- [ ] sitemap.xml を Search Console に送信（/sitemap.xml で自動生成済み）
- [ ] robots.txt 確認（/robots.txt で自動生成済み）
- [ ] OGP 画像（/og-image.jpg）を正式画像に差し替え
- [ ] favicon を正式ファイルに差し替え

### 公開前に確認するページ
- [ ] / (トップ)
- [ ] /contact (フォーム動作確認)
- [ ] /about (会社情報)
- [ ] /privacy (プライバシーポリシー)
- [ ] /works (施工対応例)
- [ ] /price (料金)
- [ ] /business/* (法人向け全6ページ)
- [ ] /interior (内装工事)
- [ ] /restoration (原状回復)
- [ ] /column (コラム一覧)

### 技術確認
- [ ] npm run build → エラーなし（現時点で確認済み）
- [ ] TypeScript エラーなし（確認済み）
- [ ] 内部リンク切れなし
- [ ] console error なし（ブラウザで確認）
- [ ] フォーム送信テスト
- [ ] スマホ表示確認（iOS Safari / Android Chrome）
- [ ] Lighthouse スコア確認

---

## お問い合わせフォーム（2026-12-26 から送信できる）

それまでは送信先が無く、完了の画面だけを出して、内容はどこにも届いていなかった（2026-12-26 に見つけて直した。それ以前の送信内容は残っていない）。

- 画面：`components/contact/ContactForm.tsx`（必須はお名前・電話かメール・相談の種類。写真は3枚まで）。項目と選択肢は `lib/contact-fields.ts`
- 送信：`/api/contact` → `next.config.ts` の `rewrites` → 運営会社（株式会社サイプレス）のサイトの受け口 `https://www.cypress-all.co.jp/api/contact/tatami`
  （リポジトリ cypress の `lib/contact-tatami.ts`）→ info@cypress-all.co.jp。お客様がメールを書いたときは、受付の控えも送る。
  このリポジトリと Vercel プロジェクトに、メール送信の鍵は要らない
- **相談の種類の選択肢を変えるときは、両方のリポジトリを同じ文字に直す**（違うと受け口が 400 を返す）
- 本番で、正しい内容の試し送信をしない（受信先に届く）。動きは、空の内容の POST が 400 を返すことで確かめる
- フォームへのリンクは `contactHref()`（相談の種類を選んでおける）。料金の計算の結果は、sessionStorage で「くわしい内容」に入る

## 料金

金額は `data/prices.ts` が正（すべて税込の目安）。`/price` の表・構造化データ・料金の計算（`components/price/PriceCalculator.tsx`）はここから出る。
2026-12-26 に、葛飾区・地域・お悩みのページに残っていた古い金額（裏返し 2,500円〜・和紙 6,500円〜 など。税別の表示もあった）を、この表に合わせた。
地域のページなどに直接書いてある金額もあるので、`data/prices.ts` を直したら `円〜` で全体を探して合わせる。

## ブログの自動投稿（2026-12-26 から Vercel Cron）

毎日 10:50（予備 15:50・テーマの補充 07:35。日本時間）に、`/api/cron/daily-post` が1本書いて Vercel Blob に置き、再デプロイなしで /blog に出る。
仕組み・手での動かし方・止め方・記録の見方は [docs/BLOG.md](docs/BLOG.md)。GitHub Actions の方式は 2026-10-16 から止まっていたため、定時の実行を外した。
固定ページやコラムを足したら、受け持つ検索語を `lib/daily-post-owned.ts` にも足す（同じ検索意図の記事を作らないため）。

## 検索に出す地域ページ

`lib/area-index.ts` が正。葛飾区の全ページと、近隣（足立区・江戸川区・墨田区・松戸市・市川市・三郷市・八潮市）・都県の入口だけを index にし、
そのほかの市区（文章が市区名の違いだけの約 2,000 ページ）は noindex・sitemap に載せない（ページは残る）。その市区の施工の実例が書けたら index に戻す。

---

## 変更履歴（施工実績の写真 — 2026-12-18）

運営者から「同じ写真を複数サイトに使ってよい」「施工写真は共有して」（2026-12-18）。提携の施工店が施工した現場の写真を、/works の上に「施工実績（実際の工事の写真）」として載せた（施工対応例・施工イメージの30件とは別の区画）。

| 対象 | 変更内容 |
|------|----------|
| `data/partner-works.ts` | 新規。施工実績1件（縁あり畳から、縁なし畳（半畳）への変更）。施工前・施工後の写真と説明は、写真で言えることだけ（施工した地域・金額・工期・畳表の素材は書かない。素材が分からないため「琉球畳」とは書かない） |
| `components/ui/PartnerWorks.tsx` | 新規。施工前・施工後の写真を並べる区画。「提携施工店の施工」という札は付けず、提携の施工店の施工であることを説明文に書く |
| `app/works/page.tsx` | 冒頭の下に施工実績の区画を追加（title・description・h1・構造化データは変えていない） |
| `public/images/nihon-tatami/jisseki/` | 施工前・施工後の写真（幅1200px の webp。位置情報などの埋め込みなし。人・持ち物・窓の外は写っていない） |

同じ日に、次も直した。

| 対象 | 変更内容 |
|------|----------|
| `eslint.config.mjs` | 新規。設定ファイルが無く `npm run lint` が動かなかった。ほかの Next.js 16 のサイトと同じ設定（core-web-vitals＋typescript）。`.claude/` は見ない |
| lint の誤り6件 | `components/layout/Header.tsx`（effect の中の setState 3か所）・`components/ui/AnimatedNumber.tsx`・`app/column/page.tsx`（`<a href="/blog">` → `<Link>`）・`scripts/generate-daily-post.ts`（`let` → `const`）。動きは変えていない。警告18件（使っていない読み込みなど）は残っている |
| `components/layout/Header.tsx` | スマホで下へスクロールしてからメニューを開くと、ヘッダー（閉じるボタン）が画面の外へ動き、メニューを閉じられなかった。Lenis を止めると html が `overflow: clip` になり、そのとき body に `overflow: hidden` を付けていたため。背面を止める先を html に変えた（Chrome と Safari〔WebKit〕、「動きを減らす」設定のあり・なしで確かめた） |

---

## 変更履歴（店名・主対象エリア変更 — 2026-10-20）

店名を「埼玉畳店」→「葛飾畳店」、主対象エリアを「埼玉県」→「東京都葛飾区」に変更。

| 対象 | 変更内容 |
|------|----------|
| `lib/site.ts` | 店名・英字表記（KATSUSHIKA TATAMI STORE）・ナビ・サイト説明文を変更。構造化データ用の対応エリア `AREA_SERVED_SCHEMA` を共通化 |
| `data/areas.ts` | 葛飾区を主対象エリアとして先頭に追加（区内12エリア）。東京都の「葛飾区」は専用ページへ誘導（`href`） |
| `data/katsushika-areas.ts` | 新規。12エリアの町名・最寄り駅・住まいの傾向・ご相談例・FAQ（事実確認済みの範囲のみ） |
| `components/templates/AreaPageTemplate.tsx` | 葛飾区のページに地域情報ブロックと FAQPage 構造化データを追加。「市区」/「エリア」の呼び分け |
| `app/area/katsushika/` | 旧 `/area/saitama/` の独自ページ29本＋ハブを移設し、葛飾区向けに書き換え |
| `app/area/saitama/{37市}` | 埼玉の市ページ（独自）を削除。埼玉県は1都6県の対応エリアとして汎用テンプレートで存続 |
| `next.config.ts` | 旧URLからの301リダイレクト（埼玉の独自ページ29本、`/area/tokyo/katsushika`、コラム20本・ブログ14本の旧スラッグ） |
| `data/column.ts` / `content/blog/` | 埼玉向けコラム20本・ブログ80本を葛飾区向けに書き換え。スラッグの saitama → katsushika |
| `scripts/generate-daily-post.ts` | 自動投稿のテーマ・地域情報・内部リンクを葛飾区向けに変更。「埼玉」「埼玉畳店」の混入を品質チェックで不合格に |

---

## 変更履歴（最終品質改善セッション — 2026-06-21）

### 安全性・仮情報の削除

| 対象 | 変更内容 |
|------|----------|
| `lib/site.ts` | SITE_TEL / SITE_EMAIL / SITE_LINE を空文字列に変更。表示は条件付きに |
| `app/page.tsx` | LocalBusiness スキーマから空の `telephone` フィールドを除去。フロー Step1「電話・LINE」→「お問い合わせフォーム」に修正 |
| `app/about/page.tsx` | 仮設立年・仮電話・仮メールを会社概要テーブルから削除。Organization スキーマから電話/メールを削除 |
| `app/contact/page.tsx` | TEL/LINE/メールブロックを条件付き表示（空なら非表示）。「返信保証」削除、送信完了文修正 |
| `components/layout/Footer.tsx` | TEL/メールリンクを条件付き表示。お問い合わせフォームリンクを常時表示 |
| `components/ui/StickyContactBar.tsx` | SITE_TEL 未設定時は電話ボタン非表示 |

### タイトル・SEO 修正

| 対象 | 変更内容 |
|------|----------|
| `lib/metadata.ts` | `buildMetadata` が返す title を `{absolute: title}` に変更 → layout テンプレートとの二重表示を解消 |
| `app/privacy/page.tsx` | 同様に `{absolute: ...}` で修正 |
| `app/works/page.tsx` | タイトル「施工事例 | ...実績」→「施工対応例・施工イメージ | ...」に変更 |
| `app/works/[slug]/page.tsx` | タイトル「施工事例」→「施工対応例・施工イメージ」 |

### 施工事例・表現の安全化

| 対象 | 変更内容 |
|------|----------|
| `data/works-detail.ts` 全30件 | `result` フィールドから疑似顧客証言を除去。「〜ご満足いただきました」→「〜という仕上がりになります」 |
| `app/page.tsx` REASONS | 「施工後の確認を徹底し、仕上がりに満足いただいてから引き渡します」→表現を softened |
| `app/works/page.tsx` | 「施工実績をご紹介します」→「施工対応例・施工イメージをご紹介します。実際の素材・費用は現地確認後にご案内します」 |
| `app/blog/page.tsx` | フォールバック投稿の「ご依頼で実施しました」→「想定例・工程の流れ」に変更 |

### UI / コンポーネント修正

| 対象 | 変更内容 |
|------|----------|
| `components/ui/Breadcrumb.tsx` | `variant="dark"`（デフォルト）で白文字化。`/` セパレータに `aria-hidden` |
| `components/ui/ColumnFilter.tsx` | 新規作成。チップ型 UI・横スクロール・ライブフィルタリング |
| `app/not-found.tsx` | 404ページ新規作成（和モダンデザイン・主要リンク） |
| `components/templates/FullServicePageTemplate.tsx` | h3 重複（mobile/desktop 二重）を単一 h3 + flexbox に修正。`⚠` 記号を削除 |

### ページ内容の大幅拡充

| ページ | 追加内容 |
|--------|----------|
| `/interior` | +6 セクション（リフォームとの違い、工事範囲詳細、費用要因、施工の流れ、施工前注意点、法人向け進め方）、FAQ 15 → 20 問 |
| `/restoration` | +6 セクション（原状回復とリフォームの違い、賃貸退去範囲、店舗退去範囲、管理会社向け流れ、費用要因、写真付き報告書）、FAQ 15 → 20 問 |
| `/business/ryokan` | +5 セクション（3重要点、客室別素材表、段階施工手順、インバウンド品質管理、メンテナンス計画）、FAQ 15 → 20 問 |
| `/business/temple-shrine` | +5 セクション（4配慮、空間別対応、整備タイムライン、縁の選び方、施工中配慮）、FAQ 15 → 20 問 |
| `/business/store` | +5 セクション（3重要点、業種別対応、営業継続施工、費用要因、整備チェックリスト）、FAQ 12 → 17 問 |
| `/business/real-estate` | FAQ 20 問・内覧整備・空室写真・売買前対応の詳細セクション |
| `/business/property-management` | FAQ 20 問・退去後対応・複数物件・写真報告の詳細セクション |
| `/privacy` | ミニマルな6項目から8セクションの正式プライバシーポリシーに拡充 |

### コラム・施工事例

| 対象 | 変更内容 |
|------|----------|
| `/column` | `ColumnFilter.tsx` 導入でチップ型カテゴリフィルタリング |
| `data/works-detail.ts` | 30件の施工対応例データの証言表現を中立化 |

---

## SEO キーワードマップ

### ブランド系
| キーワード | 対応ページ |
|---|---|
| 葛飾畳店 | / (トップ), /about |
| 葛飾畳店 料金 | /price |
| 葛飾畳店 問い合わせ | /contact |
| 葛飾畳店 施工事例 | /works |

### 葛飾区エリア系（主対象）
| キーワード | 対応ページ |
|---|---|
| 葛飾区 畳 張替え | / (トップ), /area/katsushika/tatami |
| 葛飾区 畳屋 | /area/katsushika（ハブ） |
| 葛飾区 畳 表替え | /area/katsushika/tatami-omotegae |
| 葛飾区 畳 新調 | /area/katsushika/tatami-shinchou |
| 葛飾区 畳 裏返し | /area/katsushika/tatami-uragaeshi |
| 葛飾区 襖 張替え | /area/katsushika/fusuma |
| 葛飾区 障子 張替え | /area/katsushika/shoji |
| 葛飾区 原状回復 畳 | /area/katsushika/restoration |
| 葛飾区 畳 料金 | /area/katsushika/guide-tatami-price |

### 葛飾区内エリア系（12エリア）
| キーワード | 対応ページ | 含む町名 |
|---|---|---|
| 亀有 畳 | /area/katsushika/kameari | 亀有・西亀有 |
| 金町 畳 | /area/katsushika/kanamachi | 金町・東金町・新宿（にいじゅく） |
| 柴又 畳 | /area/katsushika/shibamata | 柴又 |
| 高砂 畳 | /area/katsushika/takasago | 高砂 |
| 青戸（青砥） 畳 | /area/katsushika/aoto | 青戸 |
| 立石 畳 | /area/katsushika/tateishi | 立石・東立石 |
| 四つ木 畳 | /area/katsushika/yotsugi | 四つ木・東四つ木 |
| 堀切 畳 | /area/katsushika/horikiri | 堀切・東堀切・小菅 |
| お花茶屋 畳 | /area/katsushika/ohanajaya | お花茶屋・白鳥・宝町 |
| 新小岩 畳 | /area/katsushika/shinkoiwa | 新小岩・東新小岩・西新小岩 |
| 奥戸 畳 | /area/katsushika/okudo | 奥戸・細田・鎌倉 |
| 水元 畳 | /area/katsushika/mizumoto | 水元・東水元・西水元・南水元 |

各エリア × 12サービス（例: /area/katsushika/kameari/tatami-omotegae）も自動生成されます。地域情報は `data/katsushika-areas.ts` で管理しています。

### Google Search Console 優先送信URL
公開後に以下のURLを Search Console で手動送信してください。

1. https://www.tatami-partners.jp/
2. https://www.tatami-partners.jp/area/katsushika
3. https://www.tatami-partners.jp/area/katsushika/tatami
4. https://www.tatami-partners.jp/area/katsushika/tatami-omotegae
5. https://www.tatami-partners.jp/area/katsushika/tatami-shinchou
6. https://www.tatami-partners.jp/area/katsushika/fusuma
7. https://www.tatami-partners.jp/area/katsushika/shoji
8. https://www.tatami-partners.jp/area/katsushika/restoration
9. https://www.tatami-partners.jp/area/katsushika/kameari
10. https://www.tatami-partners.jp/area/katsushika/kanamachi
11. https://www.tatami-partners.jp/area/katsushika/shinkoiwa
12. https://www.tatami-partners.jp/area/katsushika/shibamata
13. https://www.tatami-partners.jp/area/katsushika/tateishi
14. https://www.tatami-partners.jp/area/katsushika/guide-tatami-price
15. https://www.tatami-partners.jp/services/tatami-omotegae
16. https://www.tatami-partners.jp/price
17. https://www.tatami-partners.jp/contact
18. https://www.tatami-partners.jp/about

### Google Search Console 設定手順
1. https://search.google.com/search-console/ にアクセス
2. 「URLプレフィックス」で `https://www.tatami-partners.jp/` を登録
3. 所有権確認（HTMLファイル、DNSレコード、またはGoogleアナリティクスで確認）
4. プロパティ登録後、「サイトマップ」から `sitemap.xml` を送信
5. 上記URLをURL検査からインデックス登録リクエスト
6. 4〜6週間後に「検索パフォーマンス」で「葛飾畳店」「葛飾区 畳」系クエリの表示回数を確認

---

## サイト役割の整理

このサイトは **葛飾畳店（施工会社）のコーポレートサイト** として設計されています。

- 自社での畳工事・内装・原状回復の受注サイト
- BtoC（一般住宅）と BtoB（法人・管理会社・旅館・寺社・店舗）の両対応
- 業者検索プラットフォーム的な導線は設けていない

---

## ページ構成（2,628ページ・2026-10-20 時点）

```
2,628 ページ（静的生成）
├── コア: / /about /contact /price /flow /faq /works /area /materials /problems /purpose
├── サービス: /services/tatami* /services/washi* など 11 種
├── 法人: /business/* (6種), /restoration/* (4種)
├── 目的別: /for-homeowner /for-ryokan /for-temple など
├── 比較・ガイド: /compare/* /guide/*
├── 葛飾区（主対象）: /area/katsushika（ハブ）＋12サービス＋12エリア×13（エリアTOP＋12サービス）＋独自ページ29本 = 198ページ
├── 1都6県: /area/{tokyo,chiba,saitama,kanagawa,gunma,tochigi,ibaraki} × 153市区 × 13 ＋ 都県TOP・サービス（約2,080ページ）
├── 素材: /materials/[slug] × 11
├── お悩み: /problems/[slug] × 15
├── 目的: /purpose/[slug] × 9
├── 施工対応例: /works/[slug] × 30
├── コラム: /column/[slug] × 94
└── ブログ: /blog/[slug] × 80＋自動投稿（毎日1本。docs/BLOG.md）
```

## 技術スタック

```
Next.js 16 (App Router / Turbopack) + TypeScript strict
Tailwind CSS v4 + カスタムカラー（kiji / sumi / ai / kincya / igusa）
Framer Motion（アニメーション）
Shippori Mincho（和文見出し / next/font）
Atomic Design（components/ui / sections / templates / layout）
```

## 禁止表現（コードベース全体）

- 「最安値」「絶対」「100%」「日本一」「No.1」「激安」「業界最強」「お約束します」
- 根拠のない数値実績（プレースホルダー含む）
- 疑似顧客証言（「〜とお声をいただきました」「〜とご満足いただきました」等）
- 「返信保証」などの未確定な約束
- 架空の電話番号・メールアドレス

**許容表現:** 「ご相談ください」「現地確認後に正式見積もり」「素材や枚数により変動します」「内容確認後にご連絡します」「対応できる体制を整えています」
