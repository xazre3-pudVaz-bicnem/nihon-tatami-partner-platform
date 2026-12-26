import { countPrice, sixMatPrice, unitPrice } from "@/lib/guide";
import { SOURCES } from "@/data/problems-tatami";
import type { ServiceGuide } from "@/data/service-guides";

/**
 * 畳の工事のページ（/services/*）。費用を先に出し、頼むかどうかを決めるための話だけを書く。
 * くらべる話・材料の話は /compare・/materials・/guide に任せて、ここからつなぐ。
 * 書くときの決まりは data/problems-tatami.ts の先頭と同じ。金額は unitPrice()・sixMatPrice()・countPrice() で料金表から出す。
 * 日数は「翌日〜2日ほど」（裏返し・表替え）、「数日」（新調・縁なし）でそろえる
 */
const T = "/images/nihon-tatami/tatami";
const CHECKED = "2026-12-26";
const FIRST = "2025-06-01";

const URA_ROW = "畳 裏返し";
const CHINA_ROW = "畳 表替え（中国産い草）";
const IGUSA_ROW = "畳 表替え（国産い草・機械すき）";
const IGUSA_TOP_ROW = "畳 表替え（国産い草・手刈り）";
const WASHI_ROW = "畳 表替え（和紙畳）";
const RESIN_ROW = "畳 表替え（樹脂畳）";
const NEW_ROW = "畳 新調（建材床・国産い草）";
const NEW_WARA_ROW = "畳 新調（わら床・国産い草）";
const NEW_WASHI_ROW = "畳 新調（建材床・和紙畳）";
const HERI_WASHI_ROW = "縁なし畳（和紙・半畳）";
const HERI_RESIN_ROW = "縁なし畳（樹脂・半畳）";
const RYUKYU_ROW = "琉球畳（七島い草）";
const MON_ROW = "紋縁・特注縁";

const OMOTEGAE = { label: "畳の表替え", href: "/services/tatami-omotegae" };
const URAGAESHI = { label: "畳の裏返し", href: "/services/tatami-uragaeshi" };
const SHINCHOU = { label: "畳の新調", href: "/services/tatami-shinchou" };
const HERINASHI = { label: "縁なし畳", href: "/services/herinashi-tatami" };
const WASHI = { label: "和紙の畳", href: "/services/washi-tatami" };
const RESIN = { label: "樹脂の畳", href: "/services/resin-tatami" };
const RYUKYU = { label: "琉球畳", href: "/services/ryukyu-tatami" };
const COLOR = { label: "色のある畳", href: "/services/color-tatami" };
const BERI = { label: "畳の縁", href: "/services/tatami-beri" };
const FITTINGS = { label: "襖・障子・網戸の張替え", href: "/services/fusuma-shoji-amido" };
const PRICE = { label: "料金表", href: "/price" };
const COMPARE_WORKS = { label: "裏返し・表替え・新調の違い", href: "/compare/omotegae-uragaeshi-shinchou" };
const COMPARE_SURFACES = { label: "い草・和紙・樹脂の比べ方", href: "/compare/igusa-washi-resin" };

const SHICHITOI = { label: "農林水産省「七島藺（しちとうい）」", url: "https://www.maff.go.jp/j/seisan/tokusan/shititou.html" };
const BUNKA = { label: "文化庁 文化遺産オンライン「畳製作」", url: "https://online.bunka.go.jp/heritages/detail/171215" };

/** どの工事でも同じ、頼み方の最初の2つ */
const ASK = "部屋全体と、傷んだ所の写真、枚数を、フォームから送ってください。直し方と概算をお返事します。";
const VISIT = "伺って、畳を1枚上げ、芯と床板を見ます。畳表と縁は、見本を部屋に置いて選びます。現地の確認とお見積もりは無料です。";

export const TATAMI_SERVICE_GUIDES = {
  tatami: {
    slug: "tatami",
    path: "/services/tatami",
    title: "畳の張替え（裏返し・表替え・新調）",
    metaTitle: `畳の張替え｜裏返し1枚${unitPrice(URA_ROW)}・表替え${unitPrice(CHINA_ROW)}・6畳の費用の表`,
    description: `畳の張替えは、裏返し・表替え・新調の3つです。1枚の費用と、4畳半・6畳・8畳にしたときの費用を表にしました。踏んだ感じと年数での選び方、日数、頼む前にしておくことを説明します。葛飾区の全域に伺います。`,
    answer: [
      `畳の張替えには、今の畳表を裏返す「裏返し」、畳表と縁を新しくする「表替え」、芯から作り替える「新調」があります。6畳なら、裏返しが${sixMatPrice(URA_ROW)}、国産のい草の表替えが${sixMatPrice(IGUSA_ROW)}、新調が${sixMatPrice(NEW_ROW)}です（税込の目安）。`,
      "踏んで沈まなければ、裏返しか表替えで足ります。どちらになるかは、使った年数と、い草のくずが付くかで決まります。",
    ],
    pricesFirst: true,
    prices: [
      { row: URA_ROW, when: "敷いてから2〜3年。い草のくずが付かない畳" },
      { row: CHINA_ROW, when: "費用を抑えたい部屋、貸す部屋" },
      { row: IGUSA_ROW, when: "住まいの標準" },
      { row: IGUSA_TOP_ROW, when: "床の間のある客間、お寺" },
      { row: WASHI_ROW, when: "日当たりのよい部屋、子どもの部屋" },
      { row: RESIN_ROW, when: "水拭きをしたい部屋、お店の座敷" },
      { row: NEW_ROW, when: "踏むと沈む畳を、芯から作り替える" },
      { row: HERI_WASHI_ROW, when: "縁の無い半畳を敷き詰める" },
    ],
    priceNote: "標準の縁は、この金額に含みます。",
    sections: [
      {
        heading: "どの工事になるか",
        table: {
          head: ["畳の状態", "工事", "くわしいページ"],
          rows: [
            ["2〜3年使って、少し日に焼けた", "裏返し", "[畳の裏返し](/services/tatami-uragaeshi)"],
            ["い草のくずが付く。踏んでも沈まない", "表替え", "[畳の表替え](/services/tatami-omotegae)"],
            ["踏むと沈む。水につかった", "新調", "[畳の新調](/services/tatami-shinchou)"],
            ["縁の無い、すっきりした畳にしたい", "半畳で作り直す", "[縁なし畳](/services/herinashi-tatami)"],
          ],
        },
        after: ["迷ったら、[3つの工事をくらべた表](/compare/omotegae-uragaeshi-shinchou)をご覧ください。最後は、伺って畳を1枚上げて決めます。"],
      },
      {
        heading: "部屋の広さごとの費用",
        table: {
          head: ["部屋", "裏返し", "表替え（国産のい草）", "表替え（和紙）", "新調（国産のい草）"],
          rows: [
            ["4畳半", countPrice(URA_ROW, 4.5), countPrice(IGUSA_ROW, 4.5), countPrice(WASHI_ROW, 4.5), countPrice(NEW_ROW, 4.5)],
            ["6畳", sixMatPrice(URA_ROW), sixMatPrice(IGUSA_ROW), sixMatPrice(WASHI_ROW), sixMatPrice(NEW_ROW)],
            ["8畳", countPrice(URA_ROW, 8), countPrice(IGUSA_ROW, 8), countPrice(WASHI_ROW, 8), countPrice(NEW_ROW, 8)],
          ],
        },
        after: ["1枚の金額に、枚数を掛けた目安です（4畳半は4.5枚で計算）。ほかの広さは、[料金のページ](/price#calc)で計算できます。"],
      },
      {
        heading: "頼んでから、敷き戻すまで",
        steps: [
          ASK,
          VISIT,
          "工事の日に、畳を引き取ります。家具は、前の日までに動かしておいてください。動かせない家具があるときは、お見積もりのときにお知らせください。",
          "裏返しと表替えは、翌日〜2日ほどで敷き戻します。枚数が少なければ、その日のうちに戻せることもあります。新調は、測ってから数日かかります。",
        ],
      },
      {
        heading: "一緒に頼めるもの",
        list: [
          "襖・障子・網戸の張替え。畳を引き取る日に、一緒にお預かりします（[襖・障子・網戸](/services/fusuma-shoji-amido)）",
          "壁紙と床の張替え。畳を敷く前に済ませると、新しい畳を汚しません（[内装の工事](/interior)）",
          "退去のあとの、部屋全体の直し（[賃貸の原状回復](/restoration/rental)）",
        ],
      },
      {
        heading: "伺う地域",
        body: [
          "葛飾区の全域に伺います。[亀有](/area/katsushika/kameari)、[金町](/area/katsushika/kanamachi)、[新小岩](/area/katsushika/shinkoiwa)、[柴又](/area/katsushika/shibamata)、[立石](/area/katsushika/tateishi)など、町ごとのページもあります。区の外は、住所をお知らせいただければ、伺えるかをお答えします（[対応エリア](/area)）。",
        ],
      },
    ],
    faqs: [
      { q: "1枚だけでも頼めますか？", a: "はい。シミの付いた1枚だけ、よく通る入口の1枚だけ、という頼み方もできます。まわりの畳とは、しばらく色の差が出ます。" },
      { q: "見積もりだけでも来てもらえますか？", a: "はい。現地の確認とお見積もりは無料です。見積もりのあとに断っても、費用はかかりません。" },
      { q: "家にいないといけませんか？", a: "引き取るときと、敷き戻すときに、立ち会いをお願いしています。日中が難しいときは、都合のよい時間をお知らせください。" },
      { q: "古い畳は引き取ってもらえますか？", a: "新調で要らなくなった畳は、引き取れます。費用がかかるときは、お見積もりに分けて書きます。自分で出すときの方法は、[葛飾区での畳の捨て方](/column/katsushika-tatami-shobun)にまとめています。" },
      { q: "都営住宅やURの部屋でも頼めますか？", a: "はい。住んでいる人が替えるのか、貸している側が替えるのかは、住宅ごとに決まっています。[都営・UR・公社の畳と襖](/area/katsushika/public-housing)で説明しています。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-craftsman-01.jpg`, alt: "畳の縁を合わせる作業" },
    relatedServices: [OMOTEGAE, URAGAESHI, SHINCHOU, HERINASHI, FITTINGS, PRICE],
    relatedPages: [
      COMPARE_WORKS,
      { label: "畳の選び方", href: "/guide/how-to-choose-tatami" },
      { label: "畳の寿命と、替えどきの目安", href: "/column/tatami-timing" },
      { label: "畳屋の選び方と、見積書の見方", href: "/column/tatami-company-selection-guide" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  omotegae: {
    slug: "tatami-omotegae",
    path: "/services/tatami-omotegae",
    title: "畳の表替え",
    metaTitle: `畳の表替え｜1枚${unitPrice(CHINA_ROW)}・6畳の費用と日数、直る畳の見分け方`,
    description: `畳の表替えは、芯を残して、畳表と縁を新しくする工事です。1枚の費用は、中国産のい草で${unitPrice(CHINA_ROW)}、国産で${unitPrice(IGUSA_ROW)}（税込の目安）。6畳の費用、日数、表替えで直る畳と直らない畳の見分け方を説明します。`,
    answer: [
      `表替えは、畳の芯（畳床）を残して、表面の畳表と縁を新しくする工事です。国産のい草なら1枚${unitPrice(IGUSA_ROW)}、6畳で${sixMatPrice(IGUSA_ROW)}です（税込の目安）。`,
      "い草のくずが服に付くようになり、踏んでも沈まないなら、表替えの時期です。敷いてから5〜8年が目安になります。",
    ],
    pricesFirst: true,
    prices: [
      { row: CHINA_ROW, when: "費用を抑えたい部屋、貸す部屋" },
      { row: IGUSA_ROW, when: "住まいの標準。い草の香りがほしい部屋" },
      { row: IGUSA_TOP_ROW, when: "床の間のある客間、お寺の広間" },
      { row: WASHI_ROW, when: "日当たりのよい部屋、子どもの部屋" },
      { row: RESIN_ROW, when: "水拭きをしたい部屋、お店の座敷" },
    ],
    priceNote: "標準の縁は、この金額に含みます。柄の縁や紋の縁は、別にお見積もりします。",
    sections: [
      {
        heading: "表替えで直る畳と、直らない畳",
        table: {
          head: ["畳の状態", "表替えで直るか", "気をつけること"],
          rows: [
            ["日に焼けた、色がまだら", "直る", "日当たりのよい部屋は、和紙や樹脂だと色が変わりにくい"],
            ["ささくれて、服にくずが付く", "直る", "—"],
            ["縁が破れた、ほつれた", "直る", "縁だけ替えたいときも、表替えと一緒が無駄になりにくい"],
            ["表面にカビが出た", "表面だけなら直る", "先に湿気の元を直す。芯までカビていれば新調"],
            ["畳どうしに、すき間がある", "敷き戻すときに詰められる", "大きいすき間は、新調で寸法を合わせ直す"],
            ["踏むと沈む、ふかふかする", "直らない", "[新調](/services/tatami-shinchou)になる。床板の傷みのこともある"],
          ],
        },
      },
      {
        heading: "畳表と縁を選ぶ",
        list: [
          "国産か中国産か：長く住む部屋は国産、貸す部屋は中国産、という分け方ができます（[い草の産地と等級](/materials/igusa)）",
          "い草か、和紙・樹脂か：香りがほしいならい草、水拭きしたいなら樹脂です（[8つの点でくらべた表](/compare/igusa-washi-resin)）",
          "縁の色：畳より濃い無地にすると部屋が締まり、近い色にすると広く見えます（[縁の選び方](/services/tatami-beri)）",
        ],
        after: ["芯が使えれば、い草から和紙や樹脂へも、表替えだけで替えられます。"],
      },
      {
        heading: "工事の流れと日数",
        steps: [
          ASK,
          VISIT,
          "工事の日に、畳を引き取ります。1枚ごとに寸法が違うので、敷いてあった場所を記録してから運びます。",
          "古い畳表と縁をはずし、新しい畳表を張って、縁を縫い付けます。",
          "敷き戻して、すき間と段差、襖の開け閉めを確かめます。",
        ],
        after: ["引き取ってから、翌日〜2日ほどで敷き戻します。枚数が少なければ、その日のうちに戻せることもあります。"],
      },
      {
        heading: "当日までに、しておくこと",
        list: [
          "畳の上の家具を、別の部屋に動かしておく。動かせない大きな家具は、お見積もりのときにお知らせください",
          "マンションは、エレベーターの大きさと、車を止める場所、管理組合への届け出を確かめる（[マンションの和室の畳替え](/column/katsushika-manshon-tatami)）",
          "借りている部屋は、先に貸主か管理会社の了解をもらう",
          "畳を運び出したあと、床板に掃除機をかけられるように、延長コードを用意しておくと便利です",
        ],
      },
      {
        heading: "場面ごとの案内",
        list: [
          "法事や来客の前：日にちから逆に数えて、替える順番を決めます（[来客の前に和室を整える](/purpose/before-ceremony)）",
          "退去のあとの部屋：襖と壁紙も一緒に直します（[賃貸の原状回復](/restoration/rental)）",
          "旅館の客室：予約の入っていない日に、部屋ごとに替えます（[旅館・ホテルの客室](/business/ryokan)）",
          "お寺の広間：手刈りの国産のい草と、紋の縁も選べます（[寺院・神社](/business/temple-shrine)）",
        ],
      },
    ],
    faqs: [
      { q: "表替えは、何回できますか？", a: "芯が傷むまで、くり返しできます。目安は2回ほどで、10〜20年たって踏み心地が変わったころに、新調を考えます。" },
      { q: "日にちが決まっています。間に合いますか？", a: "枚数と、その日までの日数を見てお答えします。法事や引っ越しの日が分かっているときは、早めにお知らせください。" },
      { q: "新しい畳の、い草の粉が付きます。", a: "い草を刈ったあとの、泥染めの土の粉です。乾いた布で、畳の目に沿って何度か拭くと落ち着きます。" },
      { q: "カビが生えた畳も、表替えで直りますか？", a: "表面だけのカビなら直ります。芯の裏までカビているときは、表面を新しくしてもまた出るので、新調をおすすめします。伺って畳を上げ、裏を見てからお答えします。" },
      { q: "畳表だけ買って、張ってもらえますか？", a: "張る前に、寸法と厚みが合うかを見る必要があります。お持ちの畳表の種類と枚数、写真をお知らせください。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-craftsman-01.jpg`, alt: "畳の縁を合わせる作業" },
    relatedServices: [URAGAESHI, SHINCHOU, BERI, WASHI, RESIN, PRICE],
    relatedPages: [
      { label: "葛飾区の畳の表替え", href: "/area/katsushika/tatami-omotegae" },
      COMPARE_WORKS,
      { label: "畳がささくれた・ボロボロになった", href: "/problems/tatami-sasakure" },
      { label: "畳が変色した・日に焼けた", href: "/problems/tatami-discoloration" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  uragaeshi: {
    slug: "tatami-uragaeshi",
    path: "/services/tatami-uragaeshi",
    title: "畳の裏返し",
    metaTitle: `畳の裏返し｜1枚${unitPrice(URA_ROW)}・何年目までできるか、できない畳の見分け方`,
    description: `畳の裏返しは、畳表をはずして、日に焼けていない面を上にする工事です。1枚${unitPrice(URA_ROW)}、6畳で${sixMatPrice(URA_ROW)}（税込の目安）。できるのは1回だけ。何年目までできるか、できない畳の見分け方、表替えとの選び方を説明します。`,
    answer: [
      `裏返しは、今の畳表をはずして、日に焼けていない裏の面を上にして張り直す工事です。1枚${unitPrice(URA_ROW)}、6畳で${sixMatPrice(URA_ROW)}です（税込の目安）。縁は新しくなります。`,
      "できるのは1回だけで、敷いてから、または表替えをしてから2〜3年が目安です。それより古い畳は、裏の面も傷んでいることが多く、表替えになります。",
    ],
    pricesFirst: true,
    prices: [
      { row: URA_ROW, when: "敷いてから2〜3年。い草のくずが付かない畳" },
      { row: CHINA_ROW, when: "裏の面が使えなかったときの、費用を抑えた表替え" },
      { row: IGUSA_ROW, when: "裏の面が使えなかったときの、標準の表替え" },
    ],
    priceNote: "標準の縁は、この金額に含みます。",
    sections: [
      {
        heading: "できる畳と、できない畳",
        table: {
          head: ["見るところ", "裏返しができる", "できない（表替えになる）"],
          rows: [
            ["使った年数", "2〜3年", "5年より長い"],
            ["手でなでたとき", "くずが付かない", "くずが服に付く"],
            ["シミ・カビ", "無い。あっても表面だけ", "裏まで通っている"],
            ["これまでの工事", "新調か表替えのあと、初めて", "一度、裏返したことがある"],
            ["踏んだ感じ", "沈まない", "沈む（[新調](/services/tatami-shinchou)になる）"],
          ],
        },
        after: ["裏の面は、縁をはずさないと見えません。伺って畳を上げ、使えるかを確かめてからお見積もりします。"],
      },
      {
        heading: "裏返しをするか、表替えまで待つか",
        table: {
          head: ["今の畳", "向く選び方"],
          rows: [
            ["2〜3年目で、家具の下だけ色が違う", "裏返し。色の差が目立たなくなり、縁も新しくなる"],
            ["2〜3年目で、色が変わったことだけが気になる", "急がなくてよい。日焼けは、い草の自然な変化"],
            ["4〜5年目で、ささくれが出はじめた", "裏返しても長くはもたない。表替えまで待つ"],
            ["近いうちに、部屋を貸す・売る", "裏の面がきれいなら、裏返しで費用を抑える"],
          ],
        },
      },
      {
        heading: "裏返しでは、変わらないこと",
        list: [
          "い草の香り。使ってきた畳表なので、新しい畳表ほどは戻りません",
          "踏み心地。芯はそのままなので、沈みは残ります",
          "裏まで通ったシミ。返した面にも、跡が出ます",
        ],
        after: ["和紙や樹脂の畳表は、裏返しができる商品と、できない商品があります。商品の名前が分かれば、お知らせください。"],
      },
      {
        heading: "工事の流れと日数",
        steps: [
          ASK,
          VISIT,
          "工事の日に、畳を引き取ります。畳表をはずして裏の面を上にし、新しい縁を縫い付けます。",
          "翌日〜2日ほどで敷き戻します。枚数が少なければ、その日のうちに戻せることもあります。",
        ],
      },
    ],
    faqs: [
      { q: "何年も使っていない部屋の畳は、裏返せますか？", a: "擦れていなくても、年数がたつと、い草が乾いて折れやすくなります。5年より古い畳は、裏の面を見てからの判断になります。" },
      { q: "裏返したら、次はいつ表替えですか？", a: "返した面を2〜3年使い、い草のくずが付くようになったら、表替えです。最初に敷いてから5〜8年が目安になります。" },
      { q: "縁の色は変えられますか？", a: "はい。裏返しでも縁は新しくするので、色や柄を選び直せます。標準の縁より高い縁は、差額をお見積もりに書きます。" },
      { q: "傷んだ1枚だけ、裏返せますか？", a: "できます。裏返した畳は青みが戻るので、まわりとは色の差が出ます。部屋ごと返すほうが、そろって見えます。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-minimal-01.jpg`, alt: "障子を開けた和室" },
    relatedServices: [OMOTEGAE, SHINCHOU, BERI, PRICE],
    relatedPages: [
      { label: "葛飾区の畳の裏返し", href: "/area/katsushika/tatami-uragaeshi" },
      COMPARE_WORKS,
      { label: "畳の寿命と、替えどきの目安", href: "/column/tatami-timing" },
      { label: "畳がささくれた・ボロボロになった", href: "/problems/tatami-sasakure" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  shinchou: {
    slug: "tatami-shinchou",
    path: "/services/tatami-shinchou",
    title: "畳の新調（芯から作り替え）",
    metaTitle: `畳の新調｜1枚${unitPrice(NEW_ROW)}・6畳の費用と、芯（畳床）の選び方`,
    description: `畳の新調は、芯（畳床）から新しく作る工事です。建材の芯と国産のい草で1枚${unitPrice(NEW_ROW)}、6畳で${sixMatPrice(NEW_ROW)}（税込の目安）。新調が要る畳と表替えで足りる畳の見分け方、わらと建材の芯の違い、古い畳の処分を説明します。`,
    answer: [
      `新調は、芯（畳床）・畳表・縁をすべて新しく作る工事です。建材の芯と国産のい草で1枚${unitPrice(NEW_ROW)}、6畳で${sixMatPrice(NEW_ROW)}です（税込の目安）。`,
      `踏むと沈む、水につかった、10〜20年使って段差やすき間が出た。こういう畳は、表面だけ替えても直りません。沈まないなら、表替え（6畳で${sixMatPrice(IGUSA_ROW)}）で足ります。`,
    ],
    pricesFirst: true,
    prices: [
      { row: NEW_ROW, when: "住まいと、貸す部屋の標準" },
      { row: NEW_WASHI_ROW, when: "日当たりのよい部屋、ペットや子どもの部屋" },
      { row: NEW_WARA_ROW, when: "客間、茶室、お寺。踏み心地を大切にする部屋" },
      { row: HERI_WASHI_ROW, when: "縁の無い半畳にして、作り替える" },
    ],
    priceNote: "古い畳の処分と、床板の直しが要るときは、お見積もりで分けて書きます。",
    sections: [
      {
        heading: "新調が要る畳と、表替えで足りる畳",
        table: {
          head: ["畳の状態", "工事", "先に見ること"],
          rows: [
            ["踏むと沈む、ふかふかする", "新調", "畳を上げて、床板が傷んでいないか"],
            ["水につかった、芯が濡れた", "新調", "[濡れた畳の直し方](/problems/tatami-flood-damage)"],
            ["裏までカビている", "新調", "湿気の元。直さないと、新しい畳にもカビが出る"],
            ["段差と、大きなすき間がある", "新調", "部屋のゆがみ。1枚ずつ測り直して作る"],
            ["10〜20年使ったが、沈まない", "芯を見て決める", "表替えで使えることもある"],
            ["日焼けと、ささくれだけ", "[表替え](/services/tatami-omotegae)", "—"],
          ],
        },
      },
      {
        heading: "芯（畳床）の選び方",
        table: {
          head: ["芯の種類", "作り", "向く部屋", "1枚の費用（国産のい草）"],
          rows: [
            ["建材の芯", "木の繊維の板や、発泡の板を重ねる。軽い", "マンション、2階、貸す部屋", unitPrice(NEW_ROW)],
            ["わらの芯", "稲わらを交互に積み、麻糸で縫い締める。重く、足あたりがやわらかい", "客間、茶室、お寺", unitPrice(NEW_WARA_ROW)],
            ["薄い芯（厚み1.5〜3cmほど）", "薄い板で作る", "床暖房の部屋、板の床の上", "見てからお見積もり"],
          ],
        },
        after: ["文化庁の説明では、昔からの畳は、稲わらを重ねて縫い締めた芯に、い草の畳表を張り、両側に縁を縫い付けて仕上げます。今は、軽い建材の芯が広く使われています。"],
      },
      {
        heading: "工事の流れと日数",
        steps: [
          ASK,
          "伺って、畳を上げて床板を見ます。部屋は少しずつゆがんでいるので、1枚ずつ寸法を測ります。",
          "芯・畳表・縁を選び、寸法に合わせて1枚ずつ作ります。測ってから、数日かかります。",
          "古い畳を運び出し、床板を掃除してから、新しい畳を敷きます。敷居との高さと、すき間を確かめます。",
        ],
        after: ["作っているあいだは、今の畳のまま部屋を使えます。入れ替えるのは、できあがった日です。"],
      },
      {
        heading: "畳を上げた日に、見ておくこと",
        list: [
          "床板が黒ずんでいないか、踏むとたわまないか",
          "床下から、湿った空気が上がっていないか",
          "壁ぎわに、虫の跡や木の粉が無いか",
        ],
        after: ["傷んだ床板の上に、新しい畳を敷いても、また沈みます。直すときの費用は、畳と分けてお伝えします。"],
      },
      {
        heading: "古い畳の処分",
        body: [
          "新調で要らなくなった畳は、引き取れます。費用がかかるときは、お見積もりに分けて書きます。",
          "自分で出すなら、葛飾区では粗大ごみになります。手数料と申し込み方は、[葛飾区での畳の捨て方](/column/katsushika-tatami-shobun)にまとめています。",
        ],
      },
    ],
    faqs: [
      { q: "築20年で、一度も替えていません。新調ですか？", a: "踏んで沈まず、裏にカビが無ければ、表替えで使えることもあります。畳を1枚上げて、芯を見てからお答えします。" },
      { q: "マンションの上の階にも運べますか？", a: "エレベーターに入る大きさか、階段で曲がれるかを、伺ったときに確かめます。建材の芯はわらの芯より軽く、運びやすい畳です。" },
      { q: "新調のときに、い草から和紙に替えられますか？", a: `はい。建材の芯に和紙の畳表で、1枚${unitPrice(NEW_WASHI_ROW)}です。縁の無い半畳にすることもできます。` },
      { q: "1枚だけ新調できますか？", a: "できます。芯の厚みをまわりの畳に合わせて作ります。畳表の色は、しばらく差が出ます。" },
      { q: "新しい畳は、いつまでもちますか？", a: "芯は10〜20年が目安です。そのあいだに、2〜3年で裏返し、5〜8年で表替えをします。" },
    ],
    sources: [BUNKA],
    contactTopic: "shinchou",
    image: { src: `${T}/tatami-room-traditional-01.jpg`, alt: "い草の畳を敷いた和室" },
    relatedServices: [OMOTEGAE, HERINASHI, WASHI, BERI, PRICE],
    relatedPages: [
      { label: "葛飾区の畳の新調", href: "/area/katsushika/tatami-shinchou" },
      { label: "畳が沈む・へこむ", href: "/problems/tatami-sunken" },
      { label: "畳の大きさ（江戸間・団地間・京間）", href: "/column/tatami-size-guide" },
      COMPARE_WORKS,
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  herinashi: {
    slug: "herinashi-tatami",
    path: "/services/herinashi-tatami",
    title: "縁なし畳（へりなしたたみ）",
    metaTitle: `縁なし畳の費用｜半畳1枚${unitPrice(HERI_WASHI_ROW)}・6畳12枚の金額と、材料の選び方`,
    description: `縁の布を付けず、角まで畳表で包む畳です。和紙の半畳で1枚${unitPrice(HERI_WASHI_ROW)}、6畳は12枚で${countPrice(HERI_WASHI_ROW, 12)}（税込の目安）。縁のある畳から替えた現場の写真、和紙・樹脂・い草の選び方、敷き方と、傷みやすい所を説明します。`,
    answer: [
      `縁なし畳は、布の縁を付けず、角まで畳表で包んだ畳です。半畳（約88cm角）を、向きを変えながら敷くと、市松の模様に見えます。和紙の半畳が1枚${unitPrice(HERI_WASHI_ROW)}、6畳の部屋（12枚）で${countPrice(HERI_WASHI_ROW, 12)}です（税込の目安）。`,
      "縁のある畳から替えられます。今の芯は長方形なので、半畳の芯から作り直すのが基本です。",
    ],
    pricesFirst: true,
    prices: [
      { row: HERI_WASHI_ROW, when: "リビングの続きの和室。色を選んで合わせる" },
      { row: HERI_RESIN_ROW, when: "お店の小上がり、ペットのいる部屋。水拭きができる" },
      { row: RYUKYU_ROW, when: "七島い草の、昔からの琉球畳" },
    ],
    priceNote: "芯の種類と、古い畳の処分で変わります。",
    sections: [
      {
        heading: "縁のある畳から替えた現場",
        body: [
          "黒い縁の付いた長方形の畳を、縁の無い半畳に替えた現場の写真を、[施工実績](/works#jisseki)に載せています。同じ部屋の、工事の前と後です。",
        ],
      },
      {
        heading: "部屋の広さと、枚数・費用",
        table: {
          head: ["部屋", "半畳の枚数", "和紙", "樹脂"],
          rows: [
            ["3畳の小上がり", "6枚", countPrice(HERI_WASHI_ROW, 6), countPrice(HERI_RESIN_ROW, 6)],
            ["4畳半", "9枚", countPrice(HERI_WASHI_ROW, 9), countPrice(HERI_RESIN_ROW, 9)],
            ["6畳", "12枚", countPrice(HERI_WASHI_ROW, 12), countPrice(HERI_RESIN_ROW, 12)],
            ["8畳", "16枚", countPrice(HERI_WASHI_ROW, 16), countPrice(HERI_RESIN_ROW, 16)],
          ],
        },
        after: ["1枚の金額に、枚数を掛けた目安です。部屋の形によっては、柱や壁に合わせて、寸法の違う畳が入ります。"],
      },
      {
        heading: "材料の選び方",
        table: {
          head: ["材料", "向く部屋", "気をつけること"],
          rows: [
            ["和紙", "リビングの続きの和室、子どもの部屋", "色の種類が多い。角は、い草より擦れにくい"],
            ["樹脂", "お店の小上がり、ペットのいる部屋", "水拭きできる。熱い鍋やアイロンは置けない"],
            ["い草", "香りがほしい部屋", "角を折るときに割れやすく、作れる畳表が限られる"],
            ["七島い草", "客間、宿の客室", "丈夫だが、作っている農家が少なく、費用が上がる（[琉球畳](/services/ryukyu-tatami)）"],
          ],
        },
      },
      {
        heading: "敷き方で変わる、見え方",
        list: [
          "市松敷き：同じ色の畳を、1枚ごとに向きを変えて敷きます。光の当たり方が変わり、2色に見えます",
          "同じ向き：目の向きをそろえると、1枚の布のように見えます",
          "2色：濃い色と薄い色を交互に敷きます。派手に見えやすいので、同じ系統の色から選ぶと落ち着きます",
        ],
        after: ["昼と夜、見る場所で濃淡が入れ替わります。見本は、窓のそばと部屋の奥の両方に置いて見てください。色の選び方は、[色のある畳](/services/color-tatami)で説明しています。"],
      },
      {
        heading: "頼む前に、知っておくこと",
        list: [
          "角が擦れやすい畳です。人がよく通る所と、椅子を引く所は、先に傷みます",
          "次の表替えも、縁のある畳より費用が上がります。4つの角を、1枚ずつ包む手間がかかるためです",
          "裏返しができない畳表があります。選ぶときにお伝えします",
          "敷居との高さが変わることがあります。今の畳の厚みを測って、合わせて作ります",
          "板の床の上に敷くなら、薄い畳が向きます（[板の床を畳にする方法](/blog/flooring-to-tatami-reform-guide)）",
        ],
      },
    ],
    faqs: [
      { q: "琉球畳とは違うのですか？", a: "琉球畳は、もとは七島い草の畳表を使った畳のことです。今は、縁の無い半畳の畳をまとめて「琉球畳」と呼ぶことも多く、見積もりでは、七島い草か、和紙や樹脂かを確かめてください。" },
      { q: "敷いたら、畳の色が2色に見えます。違う畳が混ざっていませんか？", a: "同じ畳です。向きを変えて敷くと、光の当たり方で濃淡が出ます。見る場所を変えると、濃い所と薄い所が入れ替わります。" },
      { q: "1畳の大きさで、縁なしにできますか？", a: "できます。長い辺の角が傷みやすくなるので、半畳に分けるほうが長くもちます。" },
      { q: "掃除は、縁のある畳と同じですか？", a: "掃除機を、畳の目に沿ってかけます。1枚ごとに向きが違うので、畳ごとに動かす向きを変えてください。" },
      { q: "工事は何日かかりますか？", a: "測って、材料と色を決めてから、作るのに数日かかります。入れ替えは、作り終えた日に行います。" },
    ],
    contactTopic: "herinashi",
    image: {
      src: "/images/nihon-tatami/jisseki/herinashi-after.webp",
      alt: "縁の無い正方形の畳を、市松模様に敷いた和室",
      caption: "実際の工事の写真です（提携の施工店の施工）",
    },
    relatedServices: [RYUKYU, COLOR, WASHI, RESIN, SHINCHOU, PRICE],
    relatedPages: [
      { label: "縁のある畳から替えた現場の写真", href: "/works#jisseki" },
      { label: "今の暮らしに合う和室にする", href: "/purpose/modern-japanese-room" },
      COMPARE_SURFACES,
      { label: "店舗の和室・小上がり", href: "/business/store" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  ryukyu: {
    slug: "ryukyu-tatami",
    path: "/services/ryukyu-tatami",
    title: "琉球畳（七島い草の畳）",
    metaTitle: `琉球畳とは｜七島い草の畳の特徴と費用・縁なし畳との違い`,
    description: `琉球畳は、もとは七島い草（しちとうい）の畳表を使った畳のことです。今は縁の無い半畳の畳も、こう呼ばれます。3つの「琉球畳」の材料と費用の違い、七島い草の産地と特徴、見積もりで確かめることを説明します。`,
    answer: [
      "琉球畳は、もとは「七島い草（しちとうい）」という草の畳表を使った畳のことです。今は、縁の無い半畳の畳を、材料にかかわらず「琉球畳」と呼ぶことが多くなりました。",
      `七島い草の畳は1枚${unitPrice(RYUKYU_ROW)}、和紙の縁なし畳は半畳1枚${unitPrice(HERI_WASHI_ROW)}です（税込の目安）。頼むときは、どちらの意味かを確かめてください。`,
    ],
    pricesFirst: true,
    prices: [
      { row: RYUKYU_ROW, when: "七島い草の、昔からの琉球畳" },
      { row: HERI_WASHI_ROW, when: "見た目が近く、色を選べる" },
      { row: HERI_RESIN_ROW, when: "見た目が近く、水拭きができる" },
    ],
    priceNote: "七島い草は作られる量が少なく、時期によって金額が変わります。",
    sections: [
      {
        heading: "「琉球畳」と呼ばれる、3つの畳",
        table: {
          head: ["", "七島い草", "和紙の縁なし", "樹脂の縁なし"],
          rows: [
            ["材料", "七島い草という草の茎", "和紙の糸", "樹脂の糸"],
            ["手ざわり", "太くて、ざっくりしている", "い草に近く、さらっとしている", "少しつるっとしている"],
            ["色", "緑から、だんだん飴色に変わる", "変わりにくい。色が選べる", "変わりにくい。色が選べる"],
            ["掃除", "から拭き", "固くしぼった布で拭ける", "水拭きできる"],
            ["向く部屋", "客間、宿の客室、茶の間", "リビングの続きの和室", "お店の小上がり、ペットの部屋"],
          ],
        },
        after: ["和紙と樹脂の縁なし畳は、[縁なし畳のページ](/services/herinashi-tatami)で、部屋の広さごとの費用を説明しています。"],
      },
      {
        heading: "七島い草は、どんな草か",
        body: [
          "農林水産省の説明では、七島い草はカヤツリグサ科の植物で、い草（イグサ科）とは別の草です。茎の断面が三角形をしていて、刈ったあとに2つに割いてから乾かします。",
          "昔は、柔道の畳にも使われていました。1964年の東京オリンピックの柔道の会場も、七島い草の畳でした。",
          "苗を手で植え、手で刈る草で、機械にしにくいため、作る人が減りました。今は大分県の国東半島の、数軒の農家が作っています。その畳表は「くにさき七島藺表」の名前で、国の地理的表示（GI）に登録されています（平成28年12月）。",
        ],
      },
      {
        heading: "見積もりで、確かめること",
        list: [
          "材料の名前。「琉球畳」とだけ書いてあるときは、七島い草か、和紙や樹脂かを聞いてください",
          "1枚の大きさ。半畳か、1畳か。部屋に何枚要るか",
          "産地。七島い草なら、GIの印や、生産者の分かるものを見せてもらえるか",
          "芯の厚み。今の畳や、敷居の高さに合うか",
          "届くまでの日数。七島い草は数が少なく、日にちがかかることがあります",
        ],
      },
      {
        heading: "七島い草の畳の、手入れと傷み方",
        list: [
          "手入れは、い草の畳と同じです。目に沿って掃除機をかけ、乾いた布で拭きます",
          "はじめは、草の色にむらがあります。使ううちに、全体が飴色に近づきます",
          "縁が無いので、角と、人の通る所が先に擦れます",
          "湿気には、い草と同じように気をつけます。[カビが出たとき](/problems/tatami-mold)の手順も同じです",
        ],
      },
    ],
    faqs: [
      { q: "沖縄で作られた畳ですか？", a: "「琉球」と付いていても、沖縄で作られた畳とは限りません。国の地理的表示に登録されている七島い草の畳表は、大分県の国東半島で作られたものです。" },
      { q: "見た目だけ琉球畳のようにしたいのですが。", a: "和紙か樹脂の、縁の無い半畳で作れます。市松に敷くと、写真でよく見る琉球畳の見た目になります。" },
      { q: "七島い草の畳に、縁を付けられますか？", a: "付けられます。もとは縁の無い畳として使われてきた畳表ですが、部屋に合わせて選べます。" },
      { q: "見本は見られますか？", a: "伺うときに、七島い草・和紙・樹脂のどれを見たいかをお知らせください。用意できるかを、先にお答えします。" },
    ],
    sources: [SHICHITOI],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-ryokan-lantern-01.jpg`, alt: "灯りをともした和室" },
    relatedServices: [HERINASHI, COLOR, WASHI, SHINCHOU, PRICE],
    relatedPages: [
      { label: "琉球畳を、今の部屋に合わせる", href: "/blog/ryukyu-tatami-modern-washitsu-2" },
      COMPARE_SURFACES,
      { label: "今の暮らしに合う和室にする", href: "/purpose/modern-japanese-room" },
      { label: "旅館・ホテルの客室の畳", href: "/business/ryokan" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  washi: {
    slug: "washi-tatami",
    path: "/services/washi-tatami",
    title: "和紙の畳",
    metaTitle: `和紙の畳｜表替え1枚${unitPrice(WASHI_ROW)}・日焼けしにくい畳の長所と短所`,
    description: `和紙の畳は、和紙を細いこよりにして樹脂で包んだ糸を織った畳表です。表替えは1枚${unitPrice(WASHI_ROW)}、6畳で${sixMatPrice(WASHI_ROW)}（税込の目安）。い草とくらべた長所と短所、向く部屋、手入れ、色と商品の選び方を説明します。`,
    answer: [
      `和紙の畳は、和紙を細いこよりにして樹脂で包んだ糸で織った畳表を使います。日焼けしにくく、水をはじきやすい畳です。表替えは1枚${unitPrice(WASHI_ROW)}、6畳で${sixMatPrice(WASHI_ROW)}です（税込の目安）。`,
      "今の畳の芯が使えれば、い草の畳から、表替えだけで替えられます。い草の香りはありません。",
    ],
    pricesFirst: true,
    prices: [
      { row: WASHI_ROW, when: "今の芯を使って、い草から和紙に替える" },
      { row: HERI_WASHI_ROW, when: "縁の無い半畳にして、作り直す" },
      { row: NEW_WASHI_ROW, when: "踏むと沈む畳を、芯から作り替える" },
    ],
    sections: [
      {
        heading: "い草とくらべた、長所と短所",
        table: {
          head: ["比べるところ", "和紙", "い草"],
          rows: [
            ["日焼け", "色が変わりにくい", "緑から黄色に変わる"],
            ["擦れ", "ささくれが出にくい", "古くなると、くずが付く"],
            ["こぼしたとき", "はじくあいだに拭き取れる", "染みる"],
            ["色", "灰・墨・茶・藍など、種類が多い", "自然な緑"],
            ["香り", "無い", "い草の香りがある"],
            ["表替えの費用", unitPrice(WASHI_ROW), `国産 ${unitPrice(IGUSA_ROW)}`],
          ],
        },
        after: ["樹脂の畳も入れた表は、[い草・和紙・樹脂の比べ方](/compare/igusa-washi-resin)にあります。"],
      },
      {
        heading: "向く部屋と、向かない部屋",
        table: {
          head: ["部屋", "向くか", "理由"],
          rows: [
            ["日がよく入る部屋", "向く", "色の変わり方が、い草よりゆっくり"],
            ["子どもの部屋、食事をする部屋", "向く", "こぼしても、早く拭けば残りにくい"],
            ["犬・猫のいる部屋", "向く", "い草より爪で傷みにくい。傷が付かないわけではない"],
            ["リビングの続きの和室", "向く", "床や家具に、色を合わせられる"],
            ["毎日、水拭きをする店の座敷", "樹脂のほうが向く", "和紙は、水が続けてかかると傷む"],
            ["い草の香りを楽しみたい部屋", "い草のほうが向く", "和紙に香りは無い"],
          ],
        },
      },
      {
        heading: "商品と色の選び方",
        body: [
          "よく名前の出る和紙の畳表は、大建工業の「健やかおもて」です。色と織り方の種類が多く、縁のある畳にも、縁の無い畳にも使えます。商品の特徴は、[ダイケンの和紙の畳](/blog/daiken-tatami-washi-characteristics-merits)で説明しています。",
          "色は、見本を部屋の床に置いて決めます。小さな見本で見るより、部屋いっぱいに敷いたほうが明るく見えます。",
        ],
      },
      {
        heading: "手入れのしかた",
        list: [
          "ふだんは、目に沿って掃除機をかけ、乾いた布で拭きます",
          "汚れた所は、固くしぼった布で拭き、乾いた布で水気を取ります",
          "こぼしたら、早めに吸い取ります。目のあいだに入ると、拭いても残ることがあります",
          "アイロンの蒸気は当てません。熱で表面が傷みます",
        ],
        after: ["畳表がきれいでも、芯に湿気がたまればカビは出ます。布団やカーペットの敷きっぱなしは、い草の畳と同じように避けてください。"],
      },
    ],
    faqs: [
      { q: "和紙の畳は、破れませんか？", a: "紙のままではなく、こよりにして樹脂で包んだ糸を織っています。ふつうに歩いて破れることはありません。重い家具を引きずると、い草の畳と同じように傷みます。" },
      { q: "ダニやカビは出ませんか？", a: "い草より出にくいという試験の結果を、大建工業が公開しています。ただし、部屋の湿気やほこりが多ければ、和紙の畳でも出ます。" },
      { q: "裏返しはできますか？", a: "できる商品と、できない商品があります。選ぶときにお伝えします。" },
      { q: "窓ぎわの1〜2枚だけ、和紙にできますか？", a: "できます。い草の畳とは色と光り方が違うので、並べると分かります。部屋の全部を替えるほうが、そろって見えます。" },
    ],
    sources: [SOURCES.daiken],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-modern-01.jpg`, alt: "座卓を置いた和室" },
    relatedServices: [OMOTEGAE, HERINASHI, COLOR, RESIN, PRICE],
    relatedPages: [
      COMPARE_SURFACES,
      { label: "子どもがいる家の、畳の選び方", href: "/column/tatami-for-baby-child" },
      { label: "犬・猫と暮らす部屋の、畳と床", href: "/purpose/pet-friendly-room" },
      { label: "畳が変色した・日に焼けた", href: "/problems/tatami-discoloration" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  resin: {
    slug: "resin-tatami",
    path: "/services/resin-tatami",
    title: "樹脂の畳",
    metaTitle: `樹脂の畳｜表替え1枚${unitPrice(RESIN_ROW)}・水拭きできる畳の長所と短所`,
    description: `樹脂の畳は、樹脂の糸を織った畳表を使い、水拭きができます。表替えは1枚${unitPrice(RESIN_ROW)}、6畳で${sixMatPrice(RESIN_ROW)}（税込の目安）。お店の小上がりやペットの部屋に向く理由、熱に弱いなどの短所、和紙との選び方を説明します。`,
    answer: [
      `樹脂の畳は、樹脂の糸を織った畳表を使います。水を吸わないので、こぼしても拭き取れます。表替えは1枚${unitPrice(RESIN_ROW)}、6畳で${sixMatPrice(RESIN_ROW)}です（税込の目安）。`,
      "お店の小上がり、ペットのいる部屋、食事をする部屋に向きます。熱に弱いので、熱い鍋やアイロンを直に置く部屋には向きません。",
    ],
    pricesFirst: true,
    prices: [
      { row: RESIN_ROW, when: "今の芯を使って、樹脂に替える" },
      { row: HERI_RESIN_ROW, when: "縁の無い半畳にして、作り直す" },
      { row: WASHI_ROW, when: "くらべるための、和紙の表替え" },
    ],
    sections: [
      {
        heading: "長所と短所",
        table: {
          head: ["", "樹脂の畳"],
          rows: [
            ["水と汚れ", "吸わない。しょうゆや飲み物も、拭き取れる"],
            ["日焼け", "色が変わりにくい"],
            ["擦れ", "強い。爪や家具で引っかけると、目が浮くことがある"],
            ["熱", "弱い。アイロン、ストーブ、熱い鍋で溶けたり、跡が付いたりする"],
            ["手ざわり", "少しつるっとしている。香りは無い"],
            ["畳のすき間", "水は、畳どうしのすき間から下に入る。大量にこぼしたら、畳を上げて乾かす"],
          ],
        },
      },
      {
        heading: "樹脂と和紙で、迷ったとき",
        list: [
          "毎日水拭きをする、汚れたらすぐ洗剤で拭きたい：樹脂",
          "素足で過ごす、寝転ぶ、い草に近い見た目がいい：和紙",
          "鍋やアイロンを、畳の上で使う：い草か和紙に、敷物を合わせる",
        ],
        after: ["部屋の中で分けることもできます。食卓の下だけ樹脂、まわりは和紙、のように色をそろえて敷けます。"],
      },
      {
        heading: "お店の座敷と、小上がり",
        body: [
          "飲み物や油をこぼす所は、樹脂の畳にすると、閉店のあとの掃除が拭くだけで済みます。縁の無い半畳にすると、縁の布に汚れが残りません。",
          "工事は、定休日や、店を開ける前に合わせます。枚数の多い座敷は、半分ずつ替えることもできます（[店舗の和室・小上がり](/business/store)）。",
        ],
      },
      {
        heading: "手入れのしかた",
        list: [
          "ふだんは、掃除機のあと、固くしぼった布で拭きます",
          "油や食べこぼしは、薄めた中性洗剤で拭き、水拭きで洗剤を落とします",
          "目のあいだに入った汚れは、やわらかいブラシでかき出します",
          "熱い物は、敷物の上に置きます",
        ],
        after: ["拭けるので湿気にも強いと思われがちですが、下の芯はほかの畳と同じです。濡れたままにせず、窓を開けて乾かしてください。"],
      },
    ],
    faqs: [
      { q: "セキスイの「MIGUSA」にできますか？", a: "商品名と色をお知らせいただければ、同じもので作れるか、近いもので作るかをお答えします。MIGUSAの特徴は、[セキスイの畳](/blog/sekisui-tatami-characteristics-usage-3)で説明しています。" },
      { q: "夏は、暑くなりませんか？", a: "い草のように湿気を吸わないので、汗をかく季節は、少しべたつくと感じる方がいます。昼寝や、寝室に使うなら、和紙も見くらべてください。" },
      { q: "ペットの粗相は、拭くだけで済みますか？", a: "表面は拭けます。すき間から下に入ると、芯に臭いが残るので、畳を上げて乾かします。手順は、[畳に犬・猫がおしっこをした](/problems/tatami-pet-urine)で説明しています。" },
      { q: "床暖房の上に敷けますか？", a: "床暖房に対応した商品かどうかを確かめてから選びます。床暖房の種類が分かれば、お知らせください。" },
    ],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-rental-01.jpg`, alt: "押入れのある和室" },
    relatedServices: [WASHI, HERINASHI, COLOR, OMOTEGAE, PRICE],
    relatedPages: [
      COMPARE_SURFACES,
      { label: "店舗の和室・小上がり", href: "/business/store" },
      { label: "犬・猫と暮らす部屋の、畳と床", href: "/purpose/pet-friendly-room" },
      { label: "畳にシミ・汚れがついた", href: "/problems/tatami-stain" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  color: {
    slug: "color-tatami",
    path: "/services/color-tatami",
    title: "色のある畳（カラー畳）",
    metaTitle: `色のある畳（カラー畳）の選び方｜灰・墨・茶と、床や壁との合わせ方`,
    description: `灰・墨・茶・藍など、色のある畳は、和紙か樹脂の畳表で作ります。表替えは和紙で1枚${unitPrice(WASHI_ROW)}（税込の目安）。床と壁の色から選ぶ表、2色の市松の合わせ方、見本の見方、縁の選び方を説明します。`,
    answer: [
      `色のある畳は、和紙か樹脂の畳表で作ります。い草のような緑のほかに、灰、墨、茶、ベージュ、藍などがあります。表替えなら、和紙で1枚${unitPrice(WASHI_ROW)}、樹脂で${unitPrice(RESIN_ROW)}です（税込の目安）。`,
      "はじめに、床か壁の色に合わせる1色を決めます。迷ったら、床より少し明るい灰かベージュが、家具の色を選びません。",
    ],
    pricesFirst: true,
    prices: [
      { row: WASHI_ROW, when: "今の芯を使って、色のある和紙に替える" },
      { row: RESIN_ROW, when: "水拭きもしたい部屋" },
      { row: HERI_WASHI_ROW, when: "縁の無い半畳で、市松に敷く" },
      { row: HERI_RESIN_ROW, when: "お店の小上がりを、色と拭きやすさで選ぶ" },
    ],
    priceNote: "色と商品で変わることがあります。",
    sections: [
      {
        heading: "床と壁の色から選ぶ",
        table: {
          head: ["今の部屋", "合わせやすい色", "見え方"],
          rows: [
            ["明るい木の床（ナラ・メープルなど）", "ベージュ、薄い灰", "床との境目が目立たず、広く見える"],
            ["濃い木の床（ウォルナットなど）", "灰、墨", "落ち着いて、家具が引き立つ"],
            ["白い壁に、黒い金具の部屋", "墨、藍", "線がそろって見える"],
            ["砂壁や、柱の見える和室", "緑、薄い茶", "昔からの和室の感じを残せる"],
            ["日が入りにくい部屋", "ベージュ、薄い灰", "濃い色は、部屋が暗く見える"],
          ],
        },
      },
      {
        heading: "2色で敷くとき",
        list: [
          "同じ系統の、濃い色と薄い色にします。灰と墨、ベージュと茶のように選ぶと、うるさく見えません",
          "1色を向きを変えて敷くだけでも、2色に見えます。色選びに迷うときは、こちらが失敗しにくい方法です",
          "半分ずつではなく、入口や床の間の前だけ色を変える敷き方もあります",
        ],
      },
      {
        heading: "見本の見方",
        steps: [
          "見本を、敷く部屋の床に置きます。立てて見ると、色が違って見えます。",
          "昼の光と、夜の照明の両方で見ます。電球の色で、灰が茶色く見えることがあります。",
          "見本の向きを、90度変えます。同じ色でも、濃く見えたり薄く見えたりします。",
          "候補が2つ残ったら、明るいほうを選びます。部屋いっぱいに敷くと、見本より存在感が出ます。",
        ],
      },
      {
        heading: "縁は、付けるか付けないか",
        body: [
          "色のある畳は、縁の無い半畳にする方が多い畳です。縁を付けるなら、畳表と近い色の無地にすると、線が目立ちません。反対に、濃い縁で枠を見せると、昔ながらの畳の形が出ます。",
          "縁の無い畳の、部屋ごとの枚数と費用は、[縁なし畳](/services/herinashi-tatami)をご覧ください。",
        ],
      },
    ],
    faqs: [
      { q: "い草の畳に、色を付けられますか？", a: "染めたい草の畳表もありますが、日に焼けると色が変わります。長く同じ色で使うなら、和紙か樹脂が向きます。" },
      { q: "色のある畳は、色あせしませんか？", a: "い草より変わりにくい材料です。強い日が長く当たる窓ぎわでは、少しずつ変わることがあります。" },
      { q: "汚れが目立ちにくい色はどれですか？", a: "灰と、薄い茶です。墨のような濃い色は、ほこりと白い毛が目立ちます。" },
      { q: "お店の色に合わせられますか？", a: "決まった色の中から、近いものを選びます。お店の床や壁の写真を送っていただければ、合いそうな色をお伝えします。" },
    ],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-herinashi-01.jpg`, alt: "縁のない畳を敷いた部屋" },
    relatedServices: [HERINASHI, WASHI, RESIN, BERI, PRICE],
    relatedPages: [
      { label: "今の暮らしに合う和室にする", href: "/purpose/modern-japanese-room" },
      COMPARE_SURFACES,
      { label: "畳の選び方", href: "/guide/how-to-choose-tatami" },
      { label: "店舗の和室・小上がり", href: "/business/store" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
  beri: {
    slug: "tatami-beri",
    path: "/services/tatami-beri",
    title: "畳の縁（たたみべり）",
    metaTitle: "畳の縁（たたみべり）の種類と選び方｜無地・柄・紋縁と、費用の考え方",
    description:
      "畳の縁は、畳の長い辺を守る布です。標準の縁は、裏返し・表替え・新調の費用に含みます。無地・柄・麻・紋縁の違い、部屋の広さと畳の色から選ぶ方法、お寺の紋縁の柄合わせ、縁だけ替えられるかを説明します。",
    answer: [
      "畳の縁は、畳表の長い辺を留めて、擦れから守る布です。標準の縁なら、裏返し・表替え・新調の費用に含みます。柄の凝った縁や、お寺の紋の縁は、別にお見積もりします。",
      "迷ったら、畳より少し濃い無地を選ぶと、どの部屋にもなじみます。",
    ],
    sections: [
      {
        heading: "縁の種類",
        table: {
          head: ["種類", "見た目", "向く部屋", "費用"],
          rows: [
            ["無地", "緑、茶、紺、灰など", "ふだんの和室、貸す部屋", "標準の縁は、工事の費用に含む"],
            ["柄", "小さな花や、幾何学の柄", "子どもの部屋、趣味の部屋", "縁によって、差額が出る"],
            ["麻・綿", "つやが無く、落ち着いている", "茶室、客間", "別にお見積もり"],
            ["紋縁", "丸い紋が、同じ間隔で並ぶ", "お寺の本堂、神社", "別にお見積もり"],
          ],
        },
      },
      {
        heading: "部屋に合わせて選ぶ",
        table: {
          head: ["こう見せたい", "選ぶ縁"],
          rows: [
            ["部屋を広く見せたい", "畳に近い色の無地。線が目立たない"],
            ["部屋を引き締めたい", "畳より濃い色。茶、紺、墨"],
            ["襖や座布団と合わせたい", "襖の縁や、座布団の1色と同じ色"],
            ["線を無くしたい", "[縁なし畳](/services/herinashi-tatami)"],
          ],
        },
        after: ["縁は、部屋に何本も並びます。気に入った柄は、見本1本ではなく、2〜3本並べた様子で確かめてください。"],
      },
      {
        heading: "お寺の紋縁は、柄を合わせて敷く",
        body: [
          "文化庁の説明では、歴史のある建物の畳には、「高麗縁（こうらいべり）」や「繧繝縁（うんげんべり）」といった紋縁が使われています。縫い付けるときは、隣の畳や、直角に交わる畳の紋を合わせる「紋合わせ」をします。",
          "紋の大きさと、部屋の寸法から、1枚ごとに縁の位置を決める仕事です。紋縁をご希望のときは、今の縁の写真と、部屋の寸法をお知らせください（[寺院・神社の畳](/business/temple-shrine)）。",
        ],
      },
      {
        heading: "縁だけを替えられるか",
        body: [
          "縁をはずすと、畳表も一緒にゆるみます。縁だけの交換は手間が表替えと変わらないため、畳表の年数を見て、裏返しか表替えと一緒にするほうが無駄になりません。",
          "破れたときの応急処置は、[畳の縁が破れた・ほつれた](/problems/tatami-edge-damage)で説明しています。",
        ],
      },
    ],
    prices: [
      { row: URA_ROW, when: "標準の縁を含む" },
      { row: IGUSA_ROW, when: "標準の縁を含む" },
      { row: NEW_ROW, when: "標準の縁を含む" },
      { row: MON_ROW, when: "お寺・神社の紋縁、注文して作る縁" },
    ],
    faqs: [
      { q: "縁の見本は、見せてもらえますか？", a: "はい。伺うときに、縁の見本をお持ちします。畳表の見本の横に並べて選んでください。" },
      { q: "続きの和室は、縁をそろえたほうがいいですか？", a: "襖を開けて1部屋で使うなら、そろえると広く見えます。別々に使う部屋なら、変えても気になりません。" },
      { q: "縁を踏んではいけないのは、なぜですか？", a: "縁の布は、畳の中で先に擦れる所です。昔の縁は、今より傷みやすい絹や麻でした。家の紋を入れた縁もあり、踏まない作法になったといわれています。" },
      { q: "好きな布を、縁にできますか？", a: "厚みと幅、ほつれにくさによります。使いたい布の写真と、長さをお知らせください。" },
    ],
    sources: [BUNKA],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-large-01.jpg`, alt: "縁のある畳を敷いた広間" },
    relatedServices: [OMOTEGAE, URAGAESHI, HERINASHI, PRICE],
    relatedPages: [
      { label: "畳の縁が破れた・ほつれた", href: "/problems/tatami-edge-damage" },
      { label: "畳の選び方", href: "/guide/how-to-choose-tatami" },
      { label: "寺院・神社の畳", href: "/business/temple-shrine" },
    ],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  },
} as const satisfies Record<string, ServiceGuide>;
