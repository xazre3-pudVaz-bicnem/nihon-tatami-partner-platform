# 変更の記録（2026-12-18 まで）

2026-12-26 より前の大きな変更の記録。README から移した。ここに出てくるページやファイルには、いまは無いものがある
（ページのまとめ直しは `lib/merged-pages.ts`、いまの構成は `README.md`）。それより後の変更は、Git の履歴を見る。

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
