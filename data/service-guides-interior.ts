import { countPrice, sumPrice, unitPrice, type GuideSource } from "@/lib/guide";
import type { ServiceGuide } from "@/data/service-guides";
import { SOURCES } from "@/data/problems-tatami";

/**
 * 壁紙・床・和室リフォーム・店舗の内装のページ（/interior/*）。
 * 書くときの決まりは data/problems-tatami.ts の先頭と同じ。金額は料金表から計算する。
 * 石綿・消防・賃貸の決まりは、下の資料で確かめたことだけを書く（確かめたら updatedAt を直す）。
 */
const I = "/images/nihon-tatami/interior";
const R = "/images/nihon-tatami/restoration";
const T = "/images/nihon-tatami/tatami";
const CHECKED = "2026-12-26";
const FIRST = "2026-06-21";

export const INTERIOR_SOURCES = {
  asbestosSmall: { label: "厚生労働省 石綿総合情報ポータルサイト「小規模工事等の着工前に必要な手続きについて」", url: "https://www.ishiwata.mhlw.go.jp/procedures/" },
  asbestosOwner: { label: "厚生労働省 石綿総合情報ポータルサイト「解体・改修工事を発注するみなさまへ」", url: "https://www.ishiwata.mhlw.go.jp/customer/" },
  asbestosRule: { label: "厚生労働省「石綿障害予防規則の解説」（PDF）", url: "https://www.ishiwata.mhlw.go.jp/pdf/top2.pdf" },
  wallpaperPrice: { label: "リリカラ「壁紙の価格表」（PDF）", url: "https://www.lilycolor.co.jp/interior/download/document/23lw_pricebook.pdf" },
  fireNotice: { label: "東京消防庁「新たにテナントを使用する皆様へ」", url: "https://www.tfd.metro.tokyo.lg.jp/lfe/office_adv/tenants.html" },
  fireproofGoods: { label: "日本防炎協会「防炎物品の種類と防炎規制の対象となる防火対象物」", url: "https://www.jfra.or.jp/member/b02_01.html" },
  fireRule: { label: "消防法施行規則 第4条の3（e-Gov 法令検索）", url: "https://laws.e-gov.go.jp/law/336M50000008006" },
  interiorLimit: { label: "建築基準法施行令 第128条の4・第128条の5（e-Gov 法令検索）", url: "https://laws.e-gov.go.jp/law/325CO0000000338" },
  civilCode: { label: "民法 第621条（e-Gov 法令検索）", url: "https://laws.e-gov.go.jp/law/129AC0000000089" },
  tokyoRent: { label: "東京都「賃貸住宅トラブル防止ガイドライン」", url: "https://www.juutakuseisaku.metro.tokyo.lg.jp/fudosan/tintai/310-3" },
} as const satisfies Record<string, GuideSource>;

export const WALL_ROW = "クロス張替え（壁・量産）";
export const CEILING_ROW = "クロス張替え（天井）";
const FUNCTION_ROW = "機能性クロス（防汚・消臭等）";
const OVERLAY_ROW = "フローリング張替え（上貼り）";
export const FLOORING_ROW = "フローリング張替え（張替え）";
export const CUSHION_ROW = "クッションフロア張替え";
export const TILE_ROW = "フロアタイル張替え";
export const OMOTEGAE_ROW = "畳 表替え（国産い草・機械すき）";
const HERINASHI_ROW = "縁なし畳（和紙・半畳）";
export const FUSUMA_ROW = "ふすま張替え（量産紙）";
export const SHOJI_ROW = "障子張替え（普通紙）";

/**
 * 部屋の広さの目安。江戸間の畳（1枚 1.76m×0.88m）で数えた床の広さと、
 * 天井の高さを2.4mとした壁の広さ（窓や戸を引く前）
 */
const ROOMS = [
  { name: "4畳半", floor: 7, wall: 25 },
  { name: "6畳", floor: 9.3, wall: 30 },
  { name: "8畳", floor: 12.4, wall: 34 },
  { name: "10畳", floor: 15.5, wall: 38 },
  { name: "12畳", floor: 18.6, wall: 42 },
] as const;

const CROSS = { label: "壁紙の張替え", href: "/interior/cross" };
const FLOOR = { label: "床の張替え", href: "/interior/floor" };
const CUSHION = { label: "クッションフロア", href: "/interior/cushion-floor" };
const TILE = { label: "フロアタイル", href: "/interior/floor-tile" };
const HOUSE = { label: "和室リフォーム", href: "/interior/house-renovation" };
const SHOP = { label: "店舗・事務所の内装", href: "/interior/store-interior" };
const OMOTEGAE = { label: "畳の表替え", href: "/services/tatami-omotegae" };
const FITTINGS = { label: "襖・障子・網戸の張替え", href: "/services/fusuma-shoji-amido" };
const RENTAL = { label: "賃貸の原状回復", href: "/restoration/rental" };
const PRICE = { label: "料金表", href: "/price" };
const TENANT = { label: "賃貸の退去で、畳・襖の費用は誰が払う？", href: "/column/rental-tatami-guide-tenant" };

export const INTERIOR_GUIDES = {
  cross: {
    slug: "cross",
    path: "/interior/cross",
    title: "壁紙（クロス）の張替え",
    metaTitle: `壁紙（クロス）の張替え｜1m²${unitPrice(WALL_ROW)}・6畳の壁${countPrice(WALL_ROW, 30)}`,
    description: `標準の壁紙は1m²${unitPrice(WALL_ROW)}、6畳の部屋の壁なら${countPrice(WALL_ROW, 30)}（税込の目安）。広さごとの費用、見積もりの「m」と「m²」の違い、選び方、和室の砂壁、はがす前の石綿の調査を説明します。`,
    answer: [
      `標準の壁紙は、1m²${unitPrice(WALL_ROW)}（税込の目安）です。6畳の部屋の壁は約30m²なので、${countPrice(WALL_ROW, 30)}になります。`,
      "傷んだ1面だけ、1部屋だけでもお見積もりします。カビや穴があるときは、壁の下地を直してから貼ります。",
    ],
    pricesFirst: true,
    prices: [
      { row: WALL_ROW, when: "住まいと貸す部屋の標準。白や、落ち着いた柄" },
      { row: CEILING_ROW, when: "天井も一緒に替えるとき" },
      { row: FUNCTION_ROW, when: "台所の汚れ、トイレの臭い、ひっかき傷が気になる部屋" },
    ],
    priceNote: "壁の穴や段差の直し、大きな家具の移動が要るときは、別にお見積もりします。",
    sections: [
      {
        heading: "部屋の広さごとの費用",
        table: {
          head: ["部屋", "壁の広さ", "壁だけ", "壁と天井"],
          rows: ROOMS.map((r) => [
            r.name,
            `約${r.wall}m²`,
            countPrice(WALL_ROW, r.wall),
            sumPrice([
              [WALL_ROW, r.wall],
              [CEILING_ROW, r.floor],
            ]),
          ]),
        },
        after: ["標準の壁紙で、天井の高さを2.4m、窓と戸を引く前の広さで計算しています。押入れや大きな窓のある部屋は、これより少なくなります。"],
      },
      {
        heading: "見積もりの「m」と「m²」をそろえて比べる",
        body: [
          "壁紙は、幅が約92cmの巻物です。見積書の単位が「m²」ではなく「m」のことがあり、同じ壁紙でも、1mの金額は1m²の金額より1割ほど安く見えます。",
          "たとえばリリカラの価格表では、同じ壁紙が「1m 1,000円、1m² 1,090円」と書かれています（材料だけの定価）。何社かを比べるときは、単位をそろえてください。",
        ],
        list: [
          "穴や継ぎ目を埋める下地の直しが、入っているか",
          "はがした壁紙の処分が、入っているか",
          "天井が入っているか、壁だけか",
          "家具の移動を、誰がするか",
        ],
      },
      {
        heading: "部屋ごとの選び方",
        table: {
          head: ["部屋", "選び方"],
          rows: [
            ["居間・寝室", "標準の壁紙で足りる。平らな無地より、細かい凹凸のあるほうが、下地の段差が目立ちにくい"],
            ["台所・洗面所", "汚れを拭き取りやすいもの、カビの出にくいもの"],
            ["子どもや猫のいる部屋", "表面が硬く、ひっかきに強いもの"],
            ["トイレ", "臭いを抑えるもの。面積が小さいので、柄も選びやすい"],
            ["和室", "織物や和紙のような柄。畳と襖の色に合わせる"],
          ],
        },
        after: ["小さな見本で選ぶと、広い壁に貼ったときに、思ったより明るく見えます。できるだけ大きな見本を、昼の光と夜の明かりの両方で見てください。"],
      },
      {
        heading: "張替えの手順と日数",
        steps: [
          "家具を部屋の中央に寄せ、床と家具に覆いをかけます。",
          "古い壁紙をはがします。",
          "継ぎ目と穴を埋め、乾いてから平らに削ります。",
          "のりを付けて貼り、継ぎ目を押さえます。",
          "はみ出したのりを拭き取り、家具を戻します。",
        ],
        after: [
          "6畳の壁と天井で、1日ほどが目安です。住みながらなら、1部屋ずつ進めます。",
          "貼ってから数日は、冷暖房を強くかけると、継ぎ目がすくことがあります。ゆっくり乾かしてください。",
        ],
      },
      {
        heading: "和室の砂壁に、壁紙を貼る",
        body: [
          "砂壁や繊維の壁は、そのまま貼ると、砂ごとはがれます。落ちる砂を取り、下地を固める材料を塗るか、薄い板を貼ってから、壁紙を貼ります。",
          "下地の手間がかかるので、費用は壁の状態を見てからお見積もりします。柱の見える和室の作りは、そのまま残せます。",
        ],
      },
      {
        heading: "はがす前に、石綿（アスベスト）を調べる決まり",
        body: [
          "石綿は、2006年（平成18年）9月から製造や使用が禁止されました。それより前に着工した建物には、残っていることがあります。",
          "厚生労働省は、壁紙の張替えのような小さな工事でも、工事をする会社が、はがす前に石綿の有無を調べるよう求めています。",
        ],
        list: [
          "調べるのは、国の決めた講習を修了した調査者などです（2023年10月に始めた工事から）",
          "調べた結果は、工事をする会社から、頼んだ方に書面で伝える決まりです",
          "石綿が見つかると、粉を飛ばさない方法ではがすため、費用と日数が増えます",
        ],
        after: [
          "建てた年の分かる書類、図面、前に直したときの記録があれば、見積もりのときに見せてください。畳は、石綿を含まないことが明らかなものとして、この調査の対象から外れています。",
        ],
      },
    ],
    faqs: [
      { q: "壁の1面だけでも頼めますか？", a: "はい。ほかの面は日に焼けているので、同じ品番でも色が少し違って見えます。あえて違う色や柄にして、1面だけを引き立てる方法もあります。" },
      { q: "住みながら工事できますか？", a: "できます。1部屋ずつ、家具を寄せながら進めます。大きな家具は、見積もりのときに見せてください。" },
      { q: "カビが生えた壁紙は、上から貼れますか？", a: "上からは貼りません。はがして下地を乾かし、カビを落としてから貼ります。結露が原因なら、窓や換気も一緒に考えます。汚れの落とし方は[壁紙が汚れた・はがれた](/problems/wallpaper-stain)にまとめています。" },
      { q: "畳や襖と、どの順番で直しますか？", a: "壁紙が先です。壁紙、襖と障子、最後に畳の順にすると、新しい畳をのりで汚しません。まとめて頼むと、家具を動かすのも1回で済みます。" },
      { q: "貸している部屋です。退去のたびに全部替えますか？", a: "傷んだ面だけで足りることもあります。国土交通省のガイドラインでは、借主が直す範囲は1m²単位が望ましく、傷めた所を含む1面までとされています。くわしくは[賃貸の原状回復](/restoration/rental)をご覧ください。" },
    ],
    sources: [INTERIOR_SOURCES.asbestosSmall, INTERIOR_SOURCES.asbestosOwner, INTERIOR_SOURCES.asbestosRule, INTERIOR_SOURCES.wallpaperPrice, SOURCES.mlit],
    contactTopic: "interior",
    image: { src: `${R}/restoration-wallpaper-01.jpg`, alt: "壁紙を張り替える作業" },
    relatedServices: [FLOOR, FITTINGS, HOUSE, PRICE],
    relatedPages: [{ label: "壁紙が汚れた・はがれた", href: "/problems/wallpaper-stain" }, { label: "結露と湿気から、和室を守る", href: "/blog/window-condensation-damp-tatami" }, RENTAL, TENANT],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  floor: {
    slug: "floor",
    path: "/interior/floor",
    title: "床（フローリング）の張替え",
    metaTitle: `床・フローリングの張替え｜6畳の費用と、上貼り・張替えの違い`,
    description: `フローリングは、いまの床の上に貼るなら1m²${unitPrice(OVERLAY_ROW)}、はがして替えるなら${unitPrice(FLOORING_ROW)}（税込の目安）。6〜12畳の費用、4つの床材の比べ方、マンションの決まり、日数を説明します。`,
    answer: [
      `いまの床がしっかりしていれば、上に貼る方法で6畳${countPrice(OVERLAY_ROW, 9.3)}です。はがして下地から直すと、6畳${countPrice(FLOORING_ROW, 9.3)}になります（税込の目安）。`,
      "踏むと沈む、きしむ、ふくらんでいる床は、上に貼っても直りません。はがして、床の下の傷みを直してから貼ります。",
    ],
    pricesFirst: true,
    prices: [
      { row: OVERLAY_ROW, when: "床がしっかりしていて、色や傷だけを直したい" },
      { row: FLOORING_ROW, when: "沈む、きしむ、水で傷んだ。下地から直したい" },
      { row: TILE_ROW, when: "傷や土足に強くしたい。木目や石目の柄がある" },
      { row: CUSHION_ROW, when: "水回り。費用を抑えたい" },
    ],
    priceNote: "床の下の補修、幅木や敷居の直し、家具の移動が要るときは、別にお見積もりします。",
    sections: [
      {
        heading: "広さと、床材ごとの費用",
        table: {
          head: ["部屋", "フローリング（上貼り）", "フローリング（張替え）", "フロアタイル", "クッションフロア"],
          rows: ROOMS.map((r) => [`${r.name}（約${r.floor}m²）`, countPrice(OVERLAY_ROW, r.floor), countPrice(FLOORING_ROW, r.floor), countPrice(TILE_ROW, r.floor), countPrice(CUSHION_ROW, r.floor)]),
        },
        after: ["江戸間の畳の大きさで計算した、税込の目安です。柱や収納の出っ張りが多い部屋は、材料が余分に要ります。"],
      },
      {
        heading: "4つの床材の、違い",
        table: {
          head: ["床材", "踏んだ感じ", "水", "傷・へこみ", "傷んだとき"],
          rows: [
            ["フローリング（木の合板）", "硬い。足音が響きやすい", "水がたまると、ふくらむ", "物を落とすと、へこむ", "小さな傷は埋める。広ければ上貼りか張替え"],
            ["フロアタイル（硬い樹脂の板）", "硬く、冬は冷たい", "表面は強い。継ぎ目から入ることがある", "ひっかきに強い", "1枚だけ替えられる"],
            ["クッションフロア（やわらかい樹脂のシート）", "やわらかく、足音が響きにくい", "継ぎ目が少なく、水に強い", "重い家具の跡が残る", "部屋ごと貼り替える"],
            ["畳", "やわらかく、そのまま座れる", "水に弱い。拭ける和紙・樹脂もある", "重い家具の跡が残る", "1枚ずつ、表面だけを替えられる"],
          ],
        },
        after: ["くわしくは、[フロアタイル](/interior/floor-tile)、[クッションフロア](/interior/cushion-floor)、[畳とフローリングの違い](/column/tatami-vs-flooring)をご覧ください。"],
      },
      {
        heading: "見積もりの前に、床で確かめること",
        steps: [
          "部屋を端から歩いて、沈む所、きしむ所を覚えておきます。写真に印を付けて送っていただくと、早くお返事できます。",
          "戸の下のすき間を見ます。上貼りは、床が床材の厚みの分だけ高くなるので、すき間が無いと戸が当たります。",
          "廊下や隣の部屋との段差を見ます。上貼りで高くなると、つまずきやすくなることがあります。",
          "床暖房が入っているかを確かめます。使える床材と、貼り方が限られます。",
        ],
      },
      {
        heading: "分譲マンションの床",
        body: [
          "分譲マンションでは、下の階に響く音の決まりが、管理規約にあることが多く、使える床材が限られます。工事の届け出が要ることもあります。",
          "先に管理組合か管理会社で、規約の「床材」「遮音」の欄を確かめてください。規約の写しを見せていただければ、合う床材でお見積もりします。",
        ],
      },
      {
        heading: "工事の順番と日数",
        body: ["壁紙も替えるなら、壁紙、床の順です。畳のある部屋が隣にあれば、畳は最後に敷きます。"],
        list: ["6畳の上貼り：1日ほど", "はがして替える、床の下を直す：数日", "店や事務所の広い床：広さに応じて数日"],
      },
      {
        heading: "古い床をはがすとき",
        body: [
          "古い樹脂の床タイル（Pタイル）には、石綿（アスベスト）を含むものがあります。床をはがす工事も、先に石綿の有無を調べる決まりです。",
          "調べる人の資格や、頼む方に伝える決まりは、[壁紙の張替え](/interior/cross)のページにまとめています。",
        ],
      },
    ],
    faqs: [
      { q: "傷んだ所だけ直せますか？", a: "小さな傷やへこみは、埋めて目立たなくできることが多いです。同じ床材が今も手に入るとは限らないため、板を1枚だけ替えると、色が違って見えることがあります。[床に傷・へこみがついた](/problems/floor-scratch)に、直し方をまとめています。" },
      { q: "畳の部屋を、フローリングにできますか？", a: "できます。畳は厚みがあるので、下地で高さを上げてから貼ります。畳のまま直す場合との比べ方は、[和室リフォーム](/interior/house-renovation)にあります。" },
      { q: "家具を置いたままできますか？", a: "部屋の片側に寄せられる量なら、半分ずつ進められることがあります。大きな家具やピアノは、見積もりのときに見せてください。" },
      { q: "1部屋だけでも頼めますか？", a: "はい。隣の部屋と色が続いて見える所は、近い色の床材を選びます。" },
    ],
    sources: [INTERIOR_SOURCES.asbestosSmall, INTERIOR_SOURCES.asbestosOwner],
    contactTopic: "interior",
    image: { src: `${R}/restoration-floor-repair-01.jpg`, alt: "床を直す作業" },
    relatedServices: [TILE, CUSHION, HOUSE, CROSS, PRICE],
    relatedPages: [{ label: "床に傷・へこみがついた", href: "/problems/floor-scratch" }, { label: "畳とフローリング、どちらにするか", href: "/column/tatami-vs-flooring" }, { label: "介護保険で、畳を板の床に替える", href: "/area/katsushika/kaigo-jutaku-kaishu" }],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  cushionFloor: {
    slug: "cushion-floor",
    path: "/interior/cushion-floor",
    title: "クッションフロアの張替え",
    metaTitle: `クッションフロアの張替え｜1m²${unitPrice(CUSHION_ROW)}・台所やトイレの床`,
    description: `クッションフロアの張替えは1m²${unitPrice(CUSHION_ROW)}、6畳で${countPrice(CUSHION_ROW, 9.3)}（税込の目安）。台所・洗面所・貸す部屋の費用、向く所と向かない所、黒ずみやめくれの原因、日数を説明します。`,
    answer: [
      `クッションフロアは、1m²${unitPrice(CUSHION_ROW)}（税込の目安）です。6畳で${countPrice(CUSHION_ROW, 9.3)}、4畳半の台所で${countPrice(CUSHION_ROW, 7)}になります。`,
      "水に強く、足音が響きにくく、費用を抑えられる床です。重い家具の跡が残りやすいので、置く物を決めてから選びます。",
    ],
    pricesFirst: true,
    prices: [
      { row: CUSHION_ROW, when: "台所、洗面所、トイレ、子ども部屋、貸す部屋" },
      { row: TILE_ROW, when: "重い家具や、椅子のキャスターを使う部屋" },
    ],
    priceNote: "はがした床の処分、床の下の補修、便器や洗面台の取り外しが要るときは、別にお見積もりします。",
    sections: [
      {
        heading: "広さごとの費用",
        table: {
          head: ["場所", "広さの目安", "クッションフロア"],
          rows: [
            ["台所（3畳ほど）", "約4.6m²", countPrice(CUSHION_ROW, 4.6)],
            ["台所（4畳半）", "約7m²", countPrice(CUSHION_ROW, 7)],
            ["6畳の部屋", "約9.3m²", countPrice(CUSHION_ROW, 9.3)],
            ["8畳の部屋", "約12.4m²", countPrice(CUSHION_ROW, 12.4)],
          ],
        },
        after: [
          "トイレや洗面所だけのときは、この計算どおりにはなりません。面積は小さくても、便器や洗面台のまわりを切り合わせる手間がかかるためです。床のたて・よこの長さと写真を送っていただければ、概算をお返事します。",
        ],
      },
      {
        heading: "向く所と、向かない所",
        table: {
          head: ["使う所", "向き・不向き"],
          rows: [
            ["台所・洗面所・トイレ", "向く。継ぎ目が少なく、こぼした水を拭き取れる"],
            ["子ども部屋", "向く。転んだときに当たりがやわらかい。机の椅子の下には、板やマットを敷く"],
            ["貸す部屋", "向く。費用を抑えて、部屋の印象を変えられる"],
            ["重い本棚や、ベッドを置く部屋", "脚の跡が残る。広い板を脚の下に敷く"],
            ["キャスターの椅子を使う部屋、土足の店", "向かない。[フロアタイル](/interior/floor-tile)にする"],
          ],
        },
      },
      {
        heading: "替えどきの見分け方",
        table: {
          head: ["見た目", "考えられること", "すること"],
          rows: [
            ["端や継ぎ目がめくれている", "のりが弱った。下に水が入った", "つまずく前に貼り替える"],
            ["黒い点が、拭いても取れない", "下からのカビ", "はがして床板を乾かしてから貼る"],
            ["マットの形に、黄色や茶色く変わった", "ゴムの裏のマットを敷いたままにした", "色は戻らない。次からは、ゴムの付かない物を敷く"],
            ["踏むと沈む", "床板の傷み", "はがして、[床の下を直す](/interior/floor)"],
          ],
        },
      },
      {
        heading: "貼り方と日数",
        steps: [
          "古いシートと、残ったのりを取ります。",
          "床のへこみや継ぎ目を埋めて、平らにします。",
          "部屋の形に切り合わせ、のりで貼ります。",
          "水のかかる端を、防水の材料で埋めます。",
        ],
        after: [
          "トイレや洗面所だけなら半日から1日、6畳の部屋で1日ほどが目安です。",
          "便器を外して貼ると、まわりに継ぎ目が出ません。その場合は、水道の工事が加わります。外さずに、まわりを切り合わせて貼る方法もあります。",
        ],
      },
      {
        heading: "貸す部屋に使うとき",
        body: [
          "国土交通省のガイドラインでは、クッションフロアの価値は6年で1円になる計算です。長く住んだ方の退去では、借主に求められる金額は小さくなります。",
          "次の募集までの日数が短いときは、畳・襖・壁紙と一緒に見積もりをお出しします（[賃貸の原状回復](/restoration/rental)）。",
        ],
      },
    ],
    faqs: [
      { q: "トイレだけでも頼めますか？", a: "はい。床のたて・よこの長さと、便器のまわりが分かる写真を送ってください。壁紙も一緒に替えると、来てもらう回数が1回で済みます。" },
      { q: "フローリングの上から貼れますか？", a: "床が平らで、沈まなければ貼れることがあります。あとで元の床に戻したいときは、のりの跡が残るため、先にご相談ください。" },
      { q: "畳の上に敷いてもいいですか？", a: "おすすめしません。畳が湿気を逃がせなくなり、[カビ](/problems/tatami-mold)や[ダニ](/problems/tatami-dani)のもとになります。畳を外して、高さを合わせてから貼ります。" },
      { q: "柄は選べますか？", a: "木目、石目、タイルの柄などがあります。見本を見くらべて選べます。小さな部屋では、柄の大きすぎないものがまとまりやすいです。" },
    ],
    sources: [SOURCES.mlit],
    contactTopic: "interior",
    image: { src: `${R}/restoration-kitchen-check-01.jpg`, alt: "空いた部屋の台所を確かめる様子" },
    relatedServices: [TILE, FLOOR, CROSS, PRICE],
    relatedPages: [{ label: "床に傷・へこみがついた", href: "/problems/floor-scratch" }, RENTAL, TENANT],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  floorTile: {
    slug: "floor-tile",
    path: "/interior/floor-tile",
    title: "フロアタイルの張替え",
    metaTitle: `フロアタイルの張替え｜1m²${unitPrice(TILE_ROW)}・店や玄関の床にも`,
    description: `フロアタイルは1m²${unitPrice(TILE_ROW)}、6畳で${countPrice(TILE_ROW, 9.3)}、10坪の店で${countPrice(TILE_ROW, 33)}（税込の目安）。クッションフロアとの違い、のりで貼る方法と置くだけの方法、下地の直しを説明します。`,
    answer: [
      `フロアタイルは、1m²${unitPrice(TILE_ROW)}（税込の目安）です。6畳で${countPrice(TILE_ROW, 9.3)}、10坪（約33m²）の店で${countPrice(TILE_ROW, 33)}になります。`,
      "硬い樹脂の板で、ひっかき傷や土足に強く、傷んだ1枚だけを替えられます。床の凹凸がそのまま表に出るので、下地を平らにする手間が仕上がりを決めます。",
    ],
    pricesFirst: true,
    prices: [
      { row: TILE_ROW, when: "店や事務所、玄関、椅子を使う部屋" },
      { row: CUSHION_ROW, when: "水回り、足もとをやわらかくしたい部屋" },
    ],
    priceNote: "古い床をはがす費用、下地を平らにする費用は、床の状態を見てからお見積もりします。",
    sections: [
      {
        heading: "広さごとの費用",
        table: {
          head: ["場所", "広さの目安", "フロアタイル"],
          rows: [
            ["6畳の部屋", "約9.3m²", countPrice(TILE_ROW, 9.3)],
            ["8畳の部屋", "約12.4m²", countPrice(TILE_ROW, 12.4)],
            ["店・事務所（10坪）", "約33m²", countPrice(TILE_ROW, 33)],
            ["店・事務所（20坪）", "約66m²", countPrice(TILE_ROW, 66)],
          ],
        },
      },
      {
        heading: "クッションフロアとの違い",
        table: {
          head: ["比べるところ", "フロアタイル", "クッションフロア"],
          rows: [
            ["形", "硬い板を並べる", "やわらかいシートを敷く"],
            ["ひっかき・椅子の脚", "強い", "跡が残りやすい"],
            ["水", "継ぎ目から入ることがある", "継ぎ目が少なく、入りにくい"],
            ["足もと", "硬い。冬は冷たい", "やわらかい。足音も響きにくい"],
            ["傷んだとき", "その1枚を替える", "部屋ごと貼り替える"],
            ["1m²の費用（税込の目安）", unitPrice(TILE_ROW), unitPrice(CUSHION_ROW)],
          ],
        },
      },
      {
        heading: "貼り方は2通り",
        table: {
          head: ["貼り方", "向くとき", "気をつけること"],
          rows: [
            ["のりで貼る", "店、玄関、長く使う部屋", "はがすときに、のりが床に残る"],
            ["置くだけ・はめ込む", "借りている部屋、数年だけ使う部屋", "厚みがあり、戸に当たることがある。広い面では動くことがある"],
          ],
        },
        after: ["借りている部屋なら、工事の前に、貸主か管理会社に知らせてください。退去のときの扱いも、先に決めておくと安心です。"],
      },
      {
        heading: "下地で、仕上がりが決まる",
        list: [
          "床の段差や、釘の頭の出っ張りは、あとから表に浮いて見えます。先に削るか、埋めます",
          "踏むと沈む床には貼りません。板が割れたり、継ぎ目が開いたりします。[床の下から直します](/interior/floor)",
          "水回りでは、便器や流し台のまわりの継ぎ目を、防水の材料で埋めます",
          "畳の上には貼れません。畳を外し、高さを合わせてから貼ります",
        ],
      },
      {
        heading: "お店・事務所に使うとき",
        list: [
          "定休日や閉店後に、区切って進められます。広さによっては数日に分けます",
          "同じ柄が何年も続くとは限りません。替えの分を何枚か残しておくと、傷んだ所だけを直せます",
          "通路だけ色を変えて、お客さまの通る所を示す使い方もあります",
        ],
        after: ["壁紙や小上がりもまとめるときは、[店舗・事務所の内装](/interior/store-interior)をご覧ください。"],
      },
    ],
    faqs: [
      { q: "いまの床の上から貼れますか？", a: "平らで、沈まない床なら貼れることがあります。床が高くなるので、戸の下のすき間を先に確かめます。" },
      { q: "玄関だけでも頼めますか？", a: "はい。玄関やトイレだけなら、半日から1日ほどが目安です。段差のある所は、端の見切り材も一緒に見積もります。" },
      { q: "冬、冷たくないですか？", a: "木の床より冷たく感じます。足もとが気になる部屋は、クッションフロアや畳も比べてみてください。" },
      { q: "傷んだ1枚だけを、替えてもらえますか？", a: "はい。同じ柄の板が残っていれば、その1枚を替えます。無いときは、近い色の板を探すか、傷んだ所のまわりごと替えます。" },
    ],
    contactTopic: "interior",
    image: { src: `${I}/interior-completed-ldk-01.jpg`, alt: "木目の床のリビング" },
    relatedServices: [CUSHION, FLOOR, SHOP, PRICE],
    relatedPages: [{ label: "床に傷・へこみがついた", href: "/problems/floor-scratch" }, { label: "店舗・事務所の原状回復", href: "/restoration/store" }, { label: "飲食店・お店の座敷と小上がり", href: "/business/store" }],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  houseRenovation: {
    slug: "house-renovation",
    path: "/interior/house-renovation",
    title: "和室リフォーム",
    metaTitle: "和室リフォーム｜6畳の費用を3つの直し方で比べる",
    description: `6畳の和室を、①畳と襖・障子を新しくする、②縁なしの畳と白い壁にする、③板の床にする、の3つで費用を比べます。砂壁・押入れ・天井の直し方、工事の順番、先に確かめることも説明します。`,
    answer: [
      `6畳の和室は、畳の表替えと襖・障子の張替えなら${sumPrice([[OMOTEGAE_ROW, 6], [FUSUMA_ROW, 4], [SHOJI_ROW, 4]])}で、ひととおり新しくなります（税込の目安）。壁紙も替えると${sumPrice([[OMOTEGAE_ROW, 6], [FUSUMA_ROW, 4], [SHOJI_ROW, 4], [WALL_ROW, 30]])}です。`,
      "部屋の使い方を変えたいなら、縁なしの畳にして洋風に見せる方法と、畳をやめて板の床にする方法があります。床に座る・布団を敷く部屋なら、畳を残すほうが費用も日数もかかりません。",
    ],
    sections: [
      {
        heading: "6畳の和室、3つの直し方と費用",
        table: {
          head: ["直し方", "入る工事", "費用の目安"],
          rows: [
            [
              "和室のまま、ひととおり新しく",
              "畳の表替え6枚、襖4枚、障子4枚、壁紙 約30m²",
              sumPrice([
                [OMOTEGAE_ROW, 6],
                [FUSUMA_ROW, 4],
                [SHOJI_ROW, 4],
                [WALL_ROW, 30],
              ]),
            ],
            [
              "縁なしの畳と、白い壁の部屋に",
              "縁なしの半畳12枚、壁紙 約30m²、天井 約9.3m²",
              sumPrice([
                [HERINASHI_ROW, 12],
                [WALL_ROW, 30],
                [CEILING_ROW, 9.3],
              ]),
            ],
            [
              "畳をやめて、板の床に",
              "フローリング 約9.3m²、壁紙 約30m²",
              `${sumPrice([
                [FLOORING_ROW, 9.3],
                [WALL_ROW, 30],
              ])}（畳の引き取りと、高さを合わせる下地は別に見積もり）`,
            ],
          ],
        },
        after: ["料金表の1枚・1m²の金額から計算した、税込の目安です。畳が沈む部屋は、畳を床から作り替えるか、床板を直す費用が加わります。"],
      },
      {
        heading: "砂壁・天井・押入れの直し方",
        table: {
          head: ["場所", "よくある状態", "直し方"],
          rows: [
            ["砂壁・繊維の壁", "さわると砂が落ちる。色があせた", "落ちる砂を取り、下地を固めてから壁紙を貼る"],
            ["天井", "雨のしみ、板のすき間", "先に雨漏りを確かめる。板の上に薄い板を貼り、壁紙で仕上げる"],
            ["押入れ", "戸が重い。中がカビ臭い", "[襖を張り替える](/fusuma)。中は風を通してから、板や壁紙を直す"],
            ["柱・敷居", "傷、日焼け、戸が滑らない", "敷居に滑りのよいテープを貼る。柱は拭き掃除にとどめる"],
            ["窓の障子", "黄ばみ、破れ", "[張り替える](/shoji)。破れにくい紙も選べる"],
          ],
        },
      },
      {
        heading: "工事の順番",
        steps: [
          "床板の傷み、雨漏りの跡、壁のカビを見ます。原因が残ったまま、表面だけを新しくしません。",
          "天井と壁を直します。のりや粉が落ちるので、いちばん先です。",
          "板の床にするなら、畳を外し、高さを合わせて貼ります。",
          "襖と障子を入れ、開け閉めを確かめます。",
          "畳を残すなら、最後に敷きます。",
        ],
        after: ["1部屋の壁紙と畳なら1〜2日、床の工事や何部屋かをまとめるときは、数日からが目安です。"],
      },
      {
        heading: "板の床にする前に、決めておくこと",
        list: [
          "廊下との高さ。畳は厚みがあるので、下地で高さを上げないと段差が残ります",
          "敷居をどうするか。残すと、つまずくことがあります",
          "窓。障子をやめるなら、カーテンを付ける所と、外から見える範囲を考えます",
          "押入れ。棚の高さが布団に合わせてあるので、洋服を掛けるなら中の棚も変わります",
          "あとで畳に戻すか。上げた床を下げる工事が要るので、迷ううちは畳のまま直すほうが、やり直せます",
        ],
        after: ["使い方からの選び方は、[畳とフローリング、どちらにするか](/column/tatami-vs-flooring)で比べています。"],
      },
      {
        heading: "お受けできる工事の範囲",
        body: [
          "畳・襖・障子・網戸・壁紙・床は、まとめてお見積もりします。",
          "間取りの変更、水回りの移動、コンセントを増やす工事などは、内容を伺ってから、できるかどうかをお答えします。",
        ],
      },
      {
        heading: "住まいごとに、先に確かめること",
        list: [
          "分譲マンション：床材と工事の届け出の決まり（[マンションの和室の畳替え](/column/katsushika-manshon-tatami)）",
          "都営住宅・UR・公社：床を替えられるか、誰が払うか（[都営・UR・公社の畳と襖](/area/katsushika/public-housing)）",
          "要支援・要介護の認定がある方：畳を板の床に替える費用に、介護保険が使えることがあります（[葛飾区の手続き](/area/katsushika/kaigo-jutaku-kaishu)）",
          "2006年8月までに着工した家：壁や床をはがす前に、石綿の有無を調べます（[壁紙の張替え](/interior/cross)で説明しています）",
        ],
      },
    ],
    faqs: [
      { q: "壁は残して、畳と襖だけにできますか？", a: "はい。畳だけ、襖だけでもお見積もりします。先に壁紙を直すと、新しい畳を汚さずに済むので、近いうちに壁も直すなら、順番をご相談ください。" },
      { q: "和室の半分だけ、板の床にできますか？", a: "できます。通り道や窓ぎわを板にして、座る場所に畳を残す形です。高さをそろえて、つまずかないようにします。" },
      { q: "住みながら工事できますか？", a: "1部屋ずつなら、できます。荷物を隣の部屋に移せるかどうかで、日数が変わります。" },
      { q: "何から直すか、決まっていません。", a: "部屋全体の写真と、気になる所の写真を送ってください。畳・壁・建具のどれを直すと見た目がいちばん変わるかを、費用と一緒にお返事します。" },
    ],
    sources: [INTERIOR_SOURCES.asbestosSmall, INTERIOR_SOURCES.asbestosOwner],
    contactTopic: "interior",
    image: { src: `${T}/tatami-room-house-01.jpg`, alt: "板の床の部屋に続く和室" },
    relatedServices: [OMOTEGAE, { label: "縁なし畳", href: "/services/herinashi-tatami" }, FITTINGS, CROSS, FLOOR, PRICE],
    relatedPages: [
      { label: "畳からフローリングにする方法", href: "/blog/tatami-to-flooring-renovation-guide" },
      { label: "フローリングを畳にする方法", href: "/blog/flooring-to-tatami-reform-guide" },
      { label: "家を売る前に、和室を直すか", href: "/purpose/before-property-sale" },
      { label: "工事の例と費用", href: "/works#examples" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  storeInterior: {
    slug: "store-interior",
    path: "/interior/store-interior",
    title: "店舗・事務所の内装（壁紙・床・小上がり）",
    metaTitle: "店舗・事務所の内装工事｜壁紙・床・小上がりの費用と、届け出",
    description: `店や事務所の壁紙は1m²${unitPrice(WALL_ROW)}、床は${unitPrice(CUSHION_ROW)}（税込の目安）。10坪・20坪の床の費用、小上がりを作るときに決めること、防炎と内装の決まり、消防署への届け出、営業しながらの進め方を説明します。`,
    answer: [
      `壁紙は1m²${unitPrice(WALL_ROW)}、床は1m²${unitPrice(CUSHION_ROW)}からの計算です。10坪（約33m²）の床をフロアタイルにすると${countPrice(TILE_ROW, 33)}になります（税込の目安）。`,
      "小上がりの造作や、店全体の内装は、広さと形で変わるため、図面と写真を見てからお見積もりします。定休日や閉店後に合わせて、区切って進めることもできます。",
    ],
    pricesFirst: true,
    prices: [
      { row: WALL_ROW, when: "客席や事務所の壁" },
      { row: TILE_ROW, when: "土足の床。椅子を動かす客席" },
      { row: CUSHION_ROW, when: "バックヤード、更衣室、トイレ" },
      { row: "店舗内装（小上がり造作含む）", when: "小上がりを作る、店全体を直す" },
    ],
    priceNote: "夜間や早朝の作業、古い内装の撤去、下地の直しは、内容に応じて別にお見積もりします。",
    sections: [
      {
        heading: "床の広さごとの費用",
        table: {
          head: ["広さ", "フロアタイル", "クッションフロア", "フローリング（上貼り）"],
          rows: (
            [
              ["5坪（約16.5m²）", 16.5],
              ["10坪（約33m²）", 33],
              ["20坪（約66m²）", 66],
            ] as const
          ).map(([label, m2]) => [label, countPrice(TILE_ROW, m2), countPrice(CUSHION_ROW, m2), countPrice(OVERLAY_ROW, m2)]),
        },
        after: ["壁は、壁の長さに天井の高さを掛けた広さで計算します。窓と出入口は引きます。"],
      },
      {
        heading: "小上がりを作るときに、決めること",
        table: {
          head: ["決めること", "考え方"],
          rows: [
            ["広さ", "畳の枚数で決めると、材料に無駄が出ない。4人で座るなら、半畳4枚（約1.8m四方）から6枚が目安"],
            ["高さ", "腰かけやすい高さにすると、靴を脱ぐ・履くのが楽になる。下を引き出しにもできる"],
            ["畳の材料", "食べこぼしの多い店は、水拭きできる樹脂や和紙。香りを出したい店は、い草"],
            ["段差の見せ方", "上がる所に、色の違う板や明かりを入れて、つまずかないようにする"],
          ],
        },
        after: ["いまある座敷の畳だけを替えるときは、[飲食店・お店の座敷と小上がり](/business/store)をご覧ください。"],
      },
      {
        heading: "お店で使う材料の決まり",
        body: [
          "飲食店・旅館・物を売る店・病院などでは、カーテン、布のブラインド、じゅうたん、ござなどに、燃えにくい「防炎物品」を使うことが、消防法で決まっています。",
          "建物の大きさや階、火を使う厨房かどうかによっては、壁と天井の仕上げに使える材料も限られます（建築基準法の内装制限）。",
        ],
        after: ["自分の店が当てはまるかは、建物の図面を持って、設計した会社か、建物を受け持つ消防署に確かめてください。使える等級が分かれば、それに合う壁紙でお見積もりします。"],
      },
      {
        heading: "工事の前の届け出",
        list: [
          "消防署：東京消防庁は、店舗などの模様替えや間仕切りの変更は、着手する日の7日前までに「工事等計画」の届け出、店を使い始める日の7日前までに「使用開始」の届け出が必要だと案内しています",
          "建物の持ち主・管理会社：工事の申請、作業できる時間、荷物の運び入れ、使う業者の決まりを確かめます",
          "石綿（アスベスト）：壁や床をはがす前に、工事をする会社が有無を調べる決まりです。古い建物なら、図面と、前の工事の記録をご用意ください",
        ],
      },
      {
        heading: "営業しながら進める",
        list: ["閉店後、定休日、早朝に合わせます", "客席を半分に区切り、片側ずつ直します", "のりのにおいが残る工事は、休みの前の日に入れます", "畳は引き取って張り替え、次の休みに敷き戻します"],
      },
      {
        heading: "見積もりに要るもの",
        list: ["平面図（手書きでも、たて・よこの長さが分かれば足ります）", "壁・床・天井の写真", "店を開ける日、または直し終えたい日", "建物の工事の決まり（時間、エレベーター、駐車場）"],
        after: ["写真は、お問い合わせフォームに3枚まで付けられます。"],
      },
    ],
    faqs: [
      { q: "壁紙だけ、床だけでも頼めますか？", a: "はい。1面の壁紙、傷んだ床の一部からお見積もりします。" },
      { q: "居抜きの店を、短い日数で整えられますか？", a: "直す場所を絞れば、日数は短くなります。開店の日と写真を送ってください。壁紙・床・座敷の畳のうち、先に直す所をお返事します。" },
      { q: "厨房や電気、空調の工事も頼めますか？", a: "壁紙・床・畳・建具が中心です。設備の工事が要るときは、内容を伺ってから、できるかどうかをお答えします。" },
      { q: "店を閉めるときの、原状回復も頼めますか？", a: "はい。契約書でどこまで戻すかを確かめてから、お見積もりします。[店舗・事務所の原状回復](/restoration/store)をご覧ください。" },
    ],
    sources: [INTERIOR_SOURCES.fireproofGoods, INTERIOR_SOURCES.fireRule, INTERIOR_SOURCES.interiorLimit, INTERIOR_SOURCES.fireNotice, INTERIOR_SOURCES.asbestosSmall],
    contactTopic: "business",
    image: { src: `${I}/interior-store-workers-01.jpg`, alt: "店の棚と壁を仕上げる作業" },
    relatedServices: [CROSS, TILE, CUSHION, { label: "店舗・事務所の原状回復", href: "/restoration/store" }, PRICE],
    relatedPages: [{ label: "飲食店・お店の座敷と小上がり", href: "/business/store" }, { label: "旅館・ホテルの畳と襖", href: "/business/ryokan" }, { label: "見積もりから工事までの流れ", href: "/flow" }],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
} satisfies Record<string, ServiceGuide>;

export const INTERIOR_GUIDE_LIST: ServiceGuide[] = Object.values(INTERIOR_GUIDES);
