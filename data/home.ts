import { FAQ_ITEMS } from "@/data/faq";
import { GUIDES } from "@/data/guides";
import { KATSUSHIKA_GUIDES, katsushikaGuidePath } from "@/data/katsushika-guides";
import { getColumn } from "@/data/column";
import { countPrice, unitPrice, type GuidePrice } from "@/lib/guide";
import { OPERATOR } from "@/lib/site";

// トップページの内容。金額は料金表（data/prices.ts）から出す。ここに書かない

const OMOTEGAE = "畳 表替え（中国産い草）";
const SHINCHOU = "畳 新調（建材床・国産い草）";

/** 困っていることから、直し方のページへ。費用は、その工事を頼んだときの目安 */
export const HOME_SIGNS: { sign: string; work: string; cost: string; href: string }[] = [
  { sign: "ささくれて、服に草が付く", work: "裏返しか、表替え", cost: `6畳の表替え ${countPrice(OMOTEGAE, 6)}`, href: "/problems/tatami-sasakure" },
  { sign: "黄色く焼けた、色がまだら", work: "表替え", cost: `6畳の表替え ${countPrice(OMOTEGAE, 6)}`, href: "/problems/tatami-discoloration" },
  { sign: "踏むと沈む、ふわふわする", work: "芯からの新調。床板の修理になることも", cost: `6畳の新調 ${countPrice(SHINCHOU, 6)}`, href: "/problems/tatami-sunken" },
  { sign: "白や黒の点、カビの臭い", work: "まず拭き取り。芯まで届いていたら新調", cost: `6畳の新調 ${countPrice(SHINCHOU, 6)}`, href: "/problems/tatami-mold" },
  { sign: "こぼしたシミが落ちない", work: "表替え。色の付きにくい和紙や樹脂も", cost: `和紙の表替え 1枚 ${unitPrice("畳 表替え（和紙畳）")}`, href: "/problems/tatami-stain" },
  { sign: "犬や猫がおしっこをした", work: "吸い取りと、臭いの確かめ。残れば新調", cost: `樹脂の表替え 1枚 ${unitPrice("畳 表替え（樹脂畳）")}`, href: "/problems/tatami-pet-urine" },
  { sign: "襖に穴があいた、黄ばんだ", work: "紙の張替え", cost: `襖4枚 ${countPrice("ふすま張替え（量産紙）", 4)}`, href: "/problems/fusuma-hole" },
  { sign: "障子が破れた", work: "1マスだけの直しか、張替え", cost: `障子4枚 ${countPrice("障子張替え（普通紙）", 4)}`, href: "/problems/shoji-tear" },
];

/** 仕事の進め方。どれも、ほかのページ（料金・流れ・よくある質問）で案内している内容と同じにする */
export const HOME_REASONS = [
  { title: "見に行くのも、見積もりも無料", desc: "葛飾区の全域に伺います。見積もりを見てから断っても、費用はかかりません。" },
  { title: "金額を、先に出しています", desc: "1枚の金額は料金表に載せ、枚数を入れると合計が出ます。見積もりは工事ごとに分けて書き、追加が要るときは、始める前にお知らせします。" },
  { title: "見本を見て、選べます", desc: "い草・和紙・樹脂の畳表や縁の見本を、お部屋で見くらべられます。床や壁の色に合わせて決められます。" },
  { title: "1枚ずつ測って作ります", desc: "昔の木造の家は、同じ部屋でも畳の大きさが少しずつ違います。マンションの薄い畳も、厚みを測って合わせます。" },
  { title: "畳のほかも、一度に頼めます", desc: "襖・障子・網戸・壁紙・床まで、窓口は1つです。部屋の荷物を動かすのも、1回で済みます。" },
  { title: "写真を送って相談できます", desc: "フォームに、傷んだ所の写真を付けられます。離れて暮らす家族の家や、貸している部屋の相談にも使えます。" },
];

export const HOME_PRICES: GuidePrice[] = [
  { row: "畳 裏返し", when: "使い始めて2〜3年。表に大きな傷みが無い畳" },
  { row: "畳 表替え（中国産い草）", when: "費用を抑えて、見た目を新しくしたいとき" },
  { row: "畳 表替え（国産い草・機械すき）", when: "住まいの和室の標準。5〜8年ごとが目安" },
  { row: "畳 表替え（和紙畳）", when: "日の入る部屋、小さな子どもの部屋" },
  { row: "畳 新調（建材床・国産い草）", when: "踏むと沈む、芯までカビた畳" },
  { row: "縁なし畳（和紙・半畳）", when: "半畳を並べて、市松に見せる部屋" },
  { row: "ふすま張替え（量産紙）", when: "無地や、落ち着いた柄。片面か両面かは、見積もりに分けて書きます" },
  { row: "障子張替え（普通紙）", when: "破れや日焼け。2〜4年ごとが目安" },
  { row: "クロス張替え（壁・量産）", when: "汚れや、はがれ。1面だけでも" },
];

export const HOME_FLOW = [
  { title: "相談する", desc: "フォームか電話で、部屋の広さと、気になる所をお知らせください。", sub: "写真があれば、直し方と概算を先にお返事します。" },
  { title: "見に伺う（無料）", desc: "畳を上げて、芯と床板まで見ます。見本を並べて、畳表と縁を選べます。", sub: "駐車場の場所と、エレベーターの有無も、このとき確かめます。" },
  { title: "見積もりを出す", desc: "工事ごとに金額を分けて書きます。古い畳の処分や家具の移動があるときは、それも分けて書きます。", sub: "見てから断っても、費用はかかりません。" },
  { title: "畳を預かって、張り替える", desc: "裏返しと表替えは、翌日〜2日ほどで敷き戻します。芯から作る新調は、数日かかります。", sub: "枚数が少なければ、その日のうちに戻せることもあります。" },
  { title: "一緒に確かめて、終わり", desc: "敷き終わった部屋で、すき間や段差を見ていただきます。お支払いは、工事のあとです。", sub: "管理会社・オーナーの方には、前と後の写真を付けた報告書をお出しします。" },
];

export const HOME_BUSINESS = [
  { title: "不動産会社", desc: "売る前・貸す前の和室を、写真撮影や内覧の日に間に合わせる。", href: "/business/real-estate" },
  { title: "賃貸の管理会社", desc: "退去のたびの原状回復を、工事ごとの内訳と写真付きの報告書で。", href: "/business/property-management" },
  { title: "賃貸のオーナー", desc: "1部屋から。どこを直し、どこを直さないかの相談から。", href: "/business/rental-owner" },
  { title: "旅館・宿泊施設", desc: "客室を順番に。営業を止めずに、繁忙期の前に終える。", href: "/business/ryokan" },
  { title: "寺院・神社", desc: "広間の畳と、縁の選び方。法要や祭礼の日から逆算して。", href: "/business/temple-shrine" },
  { title: "飲食店・お店", desc: "座敷と小上がり。拭ける畳に替えて、休みの日に敷く。", href: "/business/store" },
];

export const HOME_ABOUT_ROWS = [
  { label: "対応エリア", value: "葛飾区の全域。1都6県のご相談もお受けします" },
  { label: "工事", value: "畳（裏返し・表替え・新調）、襖・障子・網戸、壁紙・床、原状回復" },
  { label: "お見積もり", value: "現地の確認とお見積もりは無料" },
  { label: "運営会社", value: OPERATOR.name },
];

/** スクロールに合わせて浮かび上がるステートメント */
export const HOME_STATEMENT =
  "畳の表替え・裏返し・新調から、襖・障子、内装工事、原状回復まで。葛飾区の住まいと、そこで過ごす毎日を、一枚の畳から整えます。";

/** 流れるキーワード帯 */
export const HOME_MARQUEE_WORDS = ["TATAMI", "畳表替え", "FUSUMA", "障子張替え", "INTERIOR", "内装工事", "RESTORATION", "原状回復"];

/** 頼む前に読まれる案内。題名と一言は、それぞれのページの元のデータと同じ */
export type HomeRead = { href: string; title: string; summary: string; image: string };

export const HOME_READS: HomeRead[] = [
  ...[GUIDES.works].map((g) => ({ href: g.path, title: g.title, summary: g.summary, image: g.image.src })),
  ...["tatami-company-selection-guide", "katsushika-manshon-tatami"].map((slug) => {
    const c = getColumn(slug);
    if (!c) throw new Error(`コラムがありません: ${slug}`);
    return { href: `/column/${c.slug}`, title: c.title, summary: c.summary, image: c.image.src };
  }),
  {
    href: katsushikaGuidePath(KATSUSHIKA_GUIDES.publicHousing),
    title: KATSUSHIKA_GUIDES.publicHousing.title,
    summary: "都営・UR・公社の住宅で、畳と襖の費用を誰が払うか。窓口の電話番号も。",
    image: KATSUSHIKA_GUIDES.publicHousing.image.src,
  },
];

/** トップに出す質問（全部は /faq）。質問の文が data/faq.ts と合わないと、ビルドで止まる */
const HOME_QUESTIONS = [
  "6畳の畳を替えると、いくらですか？",
  "表替え・裏返し・新調は、何が違いますか？",
  "工事は何日かかりますか？",
  "見積もりのあとに断ってもいいですか？",
  "家具が置いてあっても頼めますか？",
  "マンションや団地でも頼めますか？",
  "古い畳は引き取ってもらえますか？",
  "支払いの方法を教えてください",
];

export const HOME_FAQS = HOME_QUESTIONS.map((q) => {
  const found = FAQ_ITEMS.find((f) => f.q === q);
  if (!found) throw new Error(`よくある質問（data/faq.ts）に無い質問です: ${q}`);
  return found;
});
