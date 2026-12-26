# 運営者に確かめること

確かめられるまで、サイトには書かない（または「お見積もりでお知らせします」と書いてある）。決まったら、右の場所を直す。

## 料金

| 確かめること | いまの書き方 | 直す所 |
| --- | --- | --- |
| 琉球畳（七島い草）の金額は、半畳1枚か、1畳か | 1枚の金額だけを出し、6畳の金額は出していない | `data/prices.ts`、`lib/guide.ts` の `bundleOf` |
| 縁なし畳（和紙・樹脂）の金額に、芯（畳床）が入っているか | 「半畳1枚」の金額。芯の種類と、古い畳の処分で変わる、と書いている | `data/prices.ts`、`data/service-guides-tatami.ts` |
| 襖の金額は、片面か、両面か | 1枚の金額。両面は見積もりで、と書いている | `data/prices.ts`、`data/service-guides.ts` |
| 破れにくい障子紙・プラスチックの障子紙の金額 | 別途見積もり（以前は、ページによって違う金額が出ていた） | `data/prices.ts` |
| 急ぎの工事に、追加の料金があるか | 「急ぎのための料金は、別に決めていません」 | `data/katsushika-guides.ts` の emergency |
| 出張の費用がかかる場所と金額 | 遠い所ではかかることがある。先にお知らせする | `app/price`、`data/neighbour-areas.ts` |

## 工事

| 確かめること | いまの書き方 | 直す所 |
| --- | --- | --- |
| 表替え・裏返しの日数（その日のうちか、翌日〜2日か） | 翌日〜2日ほど。枚数が少なければ、その日に敷き戻せることもある | `data/` の全体（「翌日〜2日」で探す） |
| 壁紙・床・原状回復の前の、石綿（アスベスト）の調査を、誰がするか | 国の決まりとして、工事の前に調べることだけを書いている | `data/service-guides-interior.ts` `data/service-guides-restoration.ts` |
| ハウスクリーニングを手配できるか | 書いていない | `data/service-guides-restoration.ts` |
| 鍵の預かり・キーボックスでの工事 | 空室なら、どちらでも進められると書いている | `data/faq.ts` `data/business-guides.ts` |
| 店舗のスケルトン返し、厨房の設備や看板の撤去 | 内容を伺ってから、できるかどうかをお答えします、と書いている | `data/service-guides-restoration.ts` |
| 畳だけの引き取り | 工事と一緒のときだけ、と書いている | `data/columns-other.ts` `data/neighbour-areas.ts` |

## 制度・会社

| 確かめること | いまの書き方 | 直す所 |
| --- | --- | --- |
| 介護保険の住宅改修を受けるか。葛飾区の受領委任払いの協定を結ぶか | いったん全額を払い、あとから戻る方法で説明している | `data/katsushika-guides.ts` の kaigo |
| 電話を受ける時間（9:00〜18:00 でよいか） | トップの末尾（個人のお客様の区画）にだけ出している | `components/sections/home/FinalCtaSection.tsx` |
| LINE の公式アカウント | 出していない | `lib/site.ts` の `SITE_LINE` |
| アクセス解析（GA4）の測定 ID | 動いていない | Vercel の `NEXT_PUBLIC_GA_ID` |
