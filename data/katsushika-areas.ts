import { countPrice, sixMatPrice, sumPrice, unitPrice, type Guide, type GuideLink, type GuideSection } from "@/lib/guide";
import { CENTERS, KATSUSHIKA_SOURCES, TOWNS, TOWN_SLUGS, WARD_TOTAL, num, townTotal, type CenterName, type TownSlug } from "@/data/katsushika-facts";
import { SOURCES } from "@/data/problems-tatami";
import { OPERATOR } from "@/lib/site";

/**
 * 葛飾区のページ（/area/katsushika）と、町のページ（/area/katsushika/kameari など12ページ）。
 *
 * 地域の名前だけを替えた写しにしない。町のページには、その町にしか当てはまらないこと（団地の名前と建てた年、分譲マンションの数、
 * 介護保険の相談先、となりの市区との境）と、その町で多い相談を1つ、くわしく書く。工事そのものの説明は、工事のページに任せる。
 * 数字は data/katsushika-facts.ts から出す。「◯◯に強い畳」「湿気の多い町」のような、資料で確かめられないことは書かない。
 */
const T = "/images/nihon-tatami/tatami";
const F = "/images/nihon-tatami/fusuma";
const S = "/images/nihon-tatami/shoji";
const R = "/images/nihon-tatami/restoration";
const I = "/images/nihon-tatami/interior";
const CHECKED = "2026-12-26";
const FIRST = "2026-06-21";

const URA = "畳 裏返し";
const CHINA = "畳 表替え（中国産い草）";
const IGUSA = "畳 表替え（国産い草・機械すき）";
const IGUSA_TOP = "畳 表替え（国産い草・手刈り）";
const WASHI = "畳 表替え（和紙畳）";
const RESIN = "畳 表替え（樹脂畳）";
const NEW = "畳 新調（建材床・国産い草）";
const NEW_WARA = "畳 新調（わら床・国産い草）";
const HERI_WASHI = "縁なし畳（和紙・半畳）";
const HERI_RESIN = "縁なし畳（樹脂・半畳）";
const FUSUMA = "ふすま張替え（量産紙）";
const FUSUMA_TOP = "ふすま張替え（上級・鳥の子）";
const SHOJI = "障子張替え（普通紙）";
const SHOJI_STRONG = "障子張替え（強化・プラ障子紙）";
const AMIDO = "網戸張替え（標準ネット）";
const ONE_ROOM = "賃貸退去後の原状回復（1R・畳含む）";
const ONE_LDK = "賃貸退去後の原状回復（1LDK）";
const TWO_DK = "賃貸退去後の原状回復（2DK・畳2室）";
const WALL = "クロス張替え（壁・量産）";
const CUSHION = "クッションフロア張替え";
const FLOOR_NEW = "フローリング張替え（張替え）";

const WARD: GuideLink = { label: "葛飾区の畳屋・伺う町と料金", href: "/area/katsushika" };
const PUBLIC: GuideLink = { label: "都営・UR・公社の畳と襖の張替え", href: "/area/katsushika/public-housing" };
const KAIGO: GuideLink = { label: "介護保険で、畳を板の床に替える", href: "/area/katsushika/kaigo-jutaku-kaishu" };
const PRICE_GUIDE: GuideLink = { label: "葛飾区の畳の料金", href: "/area/katsushika/guide-tatami-price" };
const MANSHON: GuideLink = { label: "マンションの和室の畳替え", href: "/column/katsushika-manshon-tatami" };
const SHOBUN: GuideLink = { label: "葛飾区で畳を処分するには", href: "/column/katsushika-tatami-shobun" };
const work = (slug: string, label: string): GuideLink => ({ label, href: `/area/katsushika/${slug}` });
const W_OMOTEGAE = work("tatami-omotegae", "葛飾区の畳の表替え");
const W_SHINCHOU = work("tatami-shinchou", "葛飾区の畳の新調");
const W_URAGAESHI = work("tatami-uragaeshi", "葛飾区の畳の裏返し");
const W_HERINASHI = work("herinashi-tatami", "葛飾区の縁なし畳");
const W_FUSUMA = work("fusuma", "葛飾区の襖の張替え");
const W_SHOJI = work("shoji", "葛飾区の障子の張替え");
const W_AMIDO = work("amido", "葛飾区の網戸の張替え");
const W_RESTORATION = work("restoration", "葛飾区の原状回復");
const W_INTERIOR = work("interior", "葛飾区の壁紙と床の張替え");

export const townPath = (slug: TownSlug) => `/area/katsushika/${slug}`;
const near = (slug: TownSlug): GuideLink => ({ label: `${TOWNS[slug].name}の畳・襖・障子の張替え`, href: townPath(slug) });

/** 団地の表。負担の分かれ方は1か所（/area/katsushika/public-housing）に書き、ここからはつなぐだけにする */
function danchi(slug: TownSlug, heading: string, rows: string[][], more: string[] = []): GuideSection {
  const { toeiSites, toeiUnits } = townTotal(slug);
  return {
    heading,
    body: [
      `都営住宅は${toeiSites}か所、${toeiSites > 1 ? "合わせて" : ""}${num(toeiUnits)}戸です（令和8年3月末）。${toeiSites > rows.length ? "戸数の多い所を並べました。" : ""}`,
      ...more,
    ],
    table: { head: ["都営住宅", "場所", "戸数", "建てた年度"], rows },
    after: ["畳の表替え、襖紙、障子紙は、住んでいる人が業者を選んで替えます。床板が沈むときは、畳を替える前に窓口へ連絡してください（[負担の分かれ方と、窓口の電話](/area/katsushika/public-housing)）。"],
  };
}

function care(rows: [CenterName, string][]): GuideSection {
  return {
    heading: "介護保険で床を替えるときの相談先",
    body: ["要支援・要介護の認定を受けている方は、畳を滑りにくい床に替える工事に、介護保険を使えます（工事費20万円まで）。申請は工事の前です。担当のケアマネジャーがいないときは、住んでいる町を受け持つ、区の高齢者総合相談センターに相談してください。"],
    table: { head: ["センター", "場所と電話", "受け持つ町"], rows: rows.map(([name, area]) => [name, CENTERS[name], area]) },
    after: [
      `相談は無料です。月〜金曜は9〜19時、土曜は9〜17時30分に開いています。${rows.length > 1 ? "番地で分かれる町もあるので、区の一覧でも確かめてください。" : ""}[申請から支給までの順番](/area/katsushika/kaigo-jutaku-kaishu)`,
    ],
  };
}

type TownBody = Omit<Guide, "slug" | "title" | "metaTitle" | "pricesFirst" | "place" | "relatedPages" | "publishedAt" | "updatedAt" | "sources"> & {
  nearby: TownSlug[];
  relatedPages?: GuideLink[];
  sources?: Guide["sources"];
};

function town(slug: TownSlug, { nearby, relatedPages = [], sources = [], ...body }: TownBody): Guide {
  const { name } = TOWNS[slug];
  return {
    ...body,
    slug,
    title: `葛飾区${name}の畳・襖・障子の張替え`,
    metaTitle: `葛飾区${name}の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}・全域に伺います`,
    pricesFirst: true,
    place: `東京都葛飾区${name}`,
    relatedPages: [WARD, ...relatedPages, ...nearby.map(near)],
    sources: [KATSUSHIKA_SOURCES.mansion, KATSUSHIKA_SOURCES.toeiList, ...sources, KATSUSHIKA_SOURCES.care],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  };
}

const mansions = (slug: TownSlug) => {
  const { mansions: all, old } = townTotal(slug);
  return { all, old };
};

const M = Object.fromEntries(TOWN_SLUGS.map((slug) => [slug, mansions(slug)])) as Record<TownSlug, { all: number; old: number }>;

export const TOWN_GUIDES: Record<TownSlug, Guide> = {
  kameari: town("kameari", {
    description: `葛飾区亀有・西亀有の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。駅の近くのマンションの薄い畳、都営住宅とURの部屋、一戸建ての新調で、先に確かめることと費用をまとめました。見積もりは無料です。`,
    answer: [
      `亀有1〜5丁目と、西亀有1〜4丁目の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      `亀有と西亀有には、都営住宅が${num(townTotal("kameari").toeiUnits)}戸あります。団地の畳と襖紙は、住んでいる人が業者を選んで替えるものなので、直接ご依頼いただけます。`,
    ],
    prices: [
      { row: CHINA, when: "団地の部屋、貸している部屋" },
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: HERI_WASHI, when: "マンションの和室を、縁の無い半畳に替える" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
      { row: SHOJI, when: "窓の内側の障子" },
    ],
    sections: [
      {
        heading: "亀有の住まいごとに、先に確かめること",
        body: [`葛飾区の調査では、亀有と西亀有の分譲マンションは${M.kameari.all}棟。そのうち${M.kameari.old}棟が、建ってから30年以上たっています（令和4年6月）。`],
        table: {
          head: ["住まい", "先に確かめること", "くわしいページ"],
          rows: [
            ["駅の近くの分譲マンション", "畳の厚み、工事の届け出、畳がエレベーターに入るか", "[マンションの和室の畳替え](/column/katsushika-manshon-tatami)"],
            ["都営住宅・UR すまいる亀有", "床が沈まないか。階段で運ぶ階数", "[都営・UR・公社の畳と襖](/area/katsushika/public-housing)"],
            ["一戸建て", "踏んで沈む畳は、表だけでなく芯の傷み。1階の北側は、床板の湿りも見る", "[畳が沈む・ふかふかする](/problems/tatami-sunken)"],
            ["貸しているアパート", "空く日と、次の人が入る日。畳・襖・壁紙をまとめるか", "[葛飾区の原状回復](/area/katsushika/restoration)"],
          ],
        },
      },
      {
        heading: "駅の近くのマンションに多い、薄い畳",
        body: [
          "リビングの隣の和室には、板の床と段差が出ないように、2〜3cmの薄い畳が入っていることがあります。ふつうの5〜6cmの畳を入れると、敷居より高くなってしまいます。",
          "畳の端を少し持ち上げて、横から写真を撮って送ってください。厚みの見当がつくので、伺う前に概算をお返事できます。同じ厚みのまま、縁の無い半畳の畳にも替えられます。",
        ],
      },
      danchi(
        "kameari",
        "亀有・西亀有の都営住宅とUR",
        [
          ["西亀有一丁目アパート", "西亀有1丁目", "380戸", "2004〜2012年度"],
          ["亀有四丁目アパート", "亀有4丁目", "392戸", "1975年度、2011〜2014年度"],
          ["亀有一丁目アパート", "亀有1丁目", "230戸", "1975〜1979年度"],
          ["西亀有二丁目アパート", "西亀有2丁目", "127戸", "1969年度"],
        ],
        ["URの賃貸は、すまいる亀有（亀有1丁目）があります。"],
      ),
      care([
        ["亀有", "亀有の全部、西亀有4丁目と、1〜3丁目の一部"],
        ["お花茶屋", "西亀有1〜3丁目の、そのほかの番地"],
      ]),
    ],
    faqs: [
      { q: "西亀有ですが、最寄りは綾瀬駅です。来てもらえますか？", a: "はい。西亀有1〜4丁目の全部に伺います。綾瀬駅の側の足立区もお受けしています。古い畳の捨て方と手数料が葛飾区と違うので、[足立区のページ](/area/tokyo/adachi)をご覧ください。" },
      { q: "お店は亀有にあるのですか？", a: `葛飾畳店は、${OPERATOR.locality}${OPERATOR.street.replace(/-.*/, "丁目")}の${OPERATOR.name}が運営しています。畳表や襖紙の見本は、伺うときにお持ちします。お店に来ていただく必要はありません。` },
      { q: "マンションです。工事の車は、どこに停めますか？", a: "来客用の駐車場を使えるかを、管理人さんに聞いておいてください。使えないときは、近くの有料の駐車場に停めます。その費用が要るときは、工事の前にお伝えします。" },
      { q: "団地の畳は、ふつうの家の畳より小さいですか？", a: "小さいことがあります（団地間と呼びます）。表替えは今の芯をそのまま使うので、大きさは変わりません。芯から作り替えるときは、部屋を測って、その大きさで作ります。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-minimal-01.jpg`, alt: "縁の無い畳を敷き、障子を開けた和室" },
    relatedServices: [W_OMOTEGAE, W_HERINASHI, W_FUSUMA, W_SHOJI, W_RESTORATION],
    relatedPages: [MANSHON, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList],
    nearby: ["ohanajaya", "kanamachi", "aoto"],
  }),

  kanamachi: town("kanamachi", {
    description: `葛飾区金町・東金町・新宿（にいじゅく）の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。建ってから30年以上のマンションの和室、縁なし畳への入れ替え、団地の部屋で、先に確かめることと費用をまとめました。`,
    answer: [
      `金町・東金町・新宿（にいじゅく）の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      `リビングの隣の和室を、縁の無い半畳の畳に替えると、6畳で${countPrice(HERI_WASHI, 12)}が目安です。芯が沈んでいなければ、表替えで足ります。`,
    ],
    prices: [
      { row: HERI_WASHI, when: "リビングの隣の和室を、すっきり見せたいとき" },
      { row: IGUSA, when: "和室のまま、客間や寝る部屋に使うとき" },
      { row: CHINA, when: "団地の部屋、貸している部屋" },
      { row: NEW, when: "踏むと沈む畳を、芯から替えるとき" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
    ],
    sections: [
      {
        heading: "マンションの和室を、これからどう使うか",
        body: [
          `金町・東金町・新宿の分譲マンションは${M.kanamachi.all}棟。その半分の${M.kanamachi.old}棟が、建ってから30年以上たっています（令和4年6月、葛飾区の調査）。畳の芯の替えどきは10〜20年です。表だけを替えてきた部屋では、芯が沈んでいないかを先に見ます。`,
        ],
        table: {
          head: ["使い方", "直し方", "6畳の費用"],
          rows: [
            ["和室のまま使う", "表を替える。沈むときは、芯から作り替える", `表替え ${sixMatPrice(IGUSA)}、新調 ${sixMatPrice(NEW)}`],
            ["リビングとつなげて使う", "同じ厚みの、縁の無い半畳の畳を12枚", countPrice(HERI_WASHI, 12)],
            ["洋室にする", "板の床に替える。下の階への音の決まりを、管理組合に先に確かめる", `床の工事 ${countPrice(FLOOR_NEW, 9.3)}（厚みを合わせる下地は別）`],
          ],
        },
        after: ["3つの違いは、[和室リフォーム](/interior/house-renovation)でくわしくくらべています。"],
      },
      danchi(
        "kanamachi",
        "金町・東金町・新宿の都営住宅とUR",
        [
          ["新宿六丁目アパート", "新宿6丁目", "876戸", "1998〜2005年度"],
          ["新宿四丁目アパート", "新宿4丁目", "297戸", "2011〜2020年度"],
          ["葛飾新宿一丁目アパート", "新宿1丁目", "160戸", "1977〜1980年度"],
          ["東金町四丁目アパート", "東金町4丁目", "127戸", "1986年度"],
          ["東金町二丁目第２アパート", "東金町2丁目", "116戸", "1988年度"],
        ],
        ["URの賃貸は、金町駅前（東金町1丁目）、金町第一（東金町2丁目）、金町五丁目があります。"],
      ),
      care([
        ["新宿", "新宿1・2・4・5丁目と、3丁目の大部分、金町2〜6丁目と、1丁目の一部"],
        ["金町", "東金町の全部、新宿6丁目"],
        ["柴又", "金町1丁目の大部分、新宿3丁目の一部"],
      ]),
    ],
    faqs: [
      { q: "「新宿（にいじゅく）」にも来てもらえますか？", a: "はい。新宿1〜6丁目の全部に伺います。新宿区の新宿（しんじゅく）とは別の町です。住所を「葛飾区新宿◯丁目」と書いていただくと、間違いがありません。" },
      { q: "江戸川の向こうの、松戸市の家も頼めますか？", a: "はい。松戸市もお受けしています。松戸市は、市が畳を集めないので、古い畳の出し方が葛飾区と違います。くわしくは[松戸市のページ](/area/chiba/matsudo)にまとめています。" },
      { q: "引っ越しの荷物が入る前に、畳を替えられますか？", a: "はい。家具が無いうちに替えるのが、いちばん早く済みます。鍵を受け取る日と、荷物が入る日をお知らせください。順番は[入居前の畳替え](/purpose/before-moving-in)で説明しています。" },
      { q: "2部屋のうち、片方だけ縁なし畳にできますか？", a: "はい。部屋ごとに選べます。続いた2部屋では、片方を縁なしにすると見え方が変わるので、両方の写真を送っていただければ、色の合わせ方もお伝えします。" },
    ],
    contactTopic: "herinashi",
    image: { src: `${T}/tatami-room-herinashi-01.jpg`, alt: "縁の無い半畳の畳を、向きを変えて敷いた和室" },
    relatedServices: [W_HERINASHI, W_OMOTEGAE, W_SHINCHOU, W_FUSUMA, W_INTERIOR],
    relatedPages: [MANSHON, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList],
    nearby: ["mizumoto", "shibamata", "kameari"],
  }),

  shibamata: town("shibamata", {
    description: `葛飾区柴又の畳替え。床の間のある座敷や仏間の畳は、国産のい草（手刈り）が1枚${unitPrice(IGUSA_TOP)}、わらの芯の新調が1枚${unitPrice(NEW_WARA)}（税込の目安）。参道の店の座敷、都営住宅、襖と障子の費用もまとめました。`,
    answer: [
      `柴又1〜7丁目の全部に伺います。畳の表替えは、国産のい草で1枚${unitPrice(IGUSA)}、床の間のある座敷に合う手刈りのい草で${unitPrice(IGUSA_TOP)}です（税込の目安）。`,
      "昔からの家では、部屋ごとに畳の大きさが違います。1枚ずつ測って、同じ場所に戻します。",
    ],
    prices: [
      { row: IGUSA_TOP, when: "床の間のある座敷、来客の部屋" },
      { row: IGUSA, when: "仏間、毎日使う部屋" },
      { row: NEW_WARA, when: "わらの芯の畳を、同じ作りで替えるとき" },
      { row: RESIN, when: "お店の座敷。水拭きができる" },
      { row: FUSUMA_TOP, when: "座敷の襖。見本を見て選ぶ" },
      { row: SHOJI, when: "縁側の障子" },
    ],
    sections: [
      {
        heading: "座敷・仏間・茶の間の、畳の選び方",
        table: {
          head: ["部屋", "合う畳", "6畳の費用"],
          rows: [
            ["床の間のある座敷", "国産のい草の、目のそろった畳表。踏みごたえを残すなら、わらの芯", `表替え ${sixMatPrice(IGUSA_TOP)}、わらの芯で新調 ${sixMatPrice(NEW_WARA)}`],
            ["仏間", "国産のい草。縁は無地か、落ち着いた柄", `表替え ${sixMatPrice(IGUSA)}`],
            ["毎日使う茶の間", "国産のい草か、色の変わりにくい和紙", `表替え ${sixMatPrice(IGUSA)}、和紙 ${sixMatPrice(WASHI)}`],
          ],
        },
        after: [
          "法事に合わせるなら、日取りが決まったら先に、畳の枚数をお知らせください。襖と障子も替えるときは、畳より先に張り替えます（[法事・お祝いの前の畳替え](/purpose/before-ceremony)）。",
        ],
      },
      {
        heading: "参道の店の座敷を替えるとき",
        body: [
          "土日・祝日と、帝釈天の縁日（庚申の日）を外して、日を決めます。半分ずつ替えれば、席を全部は止めずに済みます。",
          `座布団や靴下で擦れる所は、水拭きのできる樹脂の畳表（1枚${unitPrice(RESIN)}）が向きます。い草の香りを残したい座敷は、国産のい草にして、替える間隔を短くする方法もあります。`,
        ],
        after: ["広さごとの費用と、休みの日の使い方は、[店舗・飲食店の畳](/business/store)にまとめています。"],
      },
      danchi("shibamata", "柴又の都営住宅", [
        ["柴又三丁目アパート", "柴又3丁目", "79戸", "1975年度"],
        ["柴又一丁目アパート", "柴又1丁目", "48戸", "1976年度"],
        ["柴又四丁目第２アパート", "柴又4丁目", "43戸", "1988年度"],
        ["柴又五丁目アパート", "柴又5丁目", "30戸", "1977年度"],
      ]),
      care([["柴又", "柴又の全部"]]),
    ],
    faqs: [
      { q: "古い家で、畳の大きさが部屋ごとに違います。", a: "よくあります。表替えは今の芯をそのまま使うので、大きさは変わりません。1枚ずつ印を付けて引き取り、元の場所に戻します。芯から作り替えるときは、部屋の四隅の角度まで測って作ります。" },
      { q: "わらの芯の畳を、同じ作りで替えられますか？", a: `はい。わらの芯と国産のい草で、1枚${unitPrice(NEW_WARA)}が目安です。重いので、2階の部屋では、軽い建材の芯もご相談ください。` },
      { q: "柴又のマンションの和室も頼めますか？", a: `はい。柴又の分譲マンションは${M.shibamata.all}棟あり、そのうち${M.shibamata.old}棟は建ってから30年以上たっています（令和4年6月、葛飾区の調査）。工事の届け出が要るかを、管理組合に先に確かめてください。` },
      { q: "お寺や集会所の、大きな広間も頼めますか？", a: "はい。枚数と、行事の日をお知らせください。使わない日が短いときは、何日かに分けて替えます（[寺社の畳](/business/temple-shrine)）。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-large-tokonoma-01.jpg`, alt: "床の間のある、縁の付いた畳の座敷" },
    relatedServices: [W_OMOTEGAE, W_SHINCHOU, W_FUSUMA, W_SHOJI],
    relatedPages: [{ label: "店舗・飲食店の畳", href: "/business/store" }, { label: "法事・お祝いの前の畳替え", href: "/purpose/before-ceremony" }],
    nearby: ["takasago", "kanamachi"],
  }),

  takasago: town("takasago", {
    description: `葛飾区高砂の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。1,011戸の都営高砂四丁目アパートなど、団地が建ってからの年数で分かる畳の替えどきと、襖・障子・網戸の費用、床がきしむときの連絡先をまとめました。`,
    answer: [
      `高砂1〜8丁目の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、襖は1枚${unitPrice(FUSUMA)}、網戸は1枚${unitPrice(AMIDO)}です（税込の目安）。`,
      "高砂四丁目の都営住宅は、2008〜2011年度に建ちました。入居したときの畳のままなら、表替えの時期（5〜8年）を過ぎています。",
    ],
    prices: [
      { row: CHINA, when: "団地の部屋、貸している部屋" },
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: WASHI, when: "子どもの部屋、日当たりのよい部屋" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
      { row: AMIDO, when: "破れた網戸。1枚から" },
    ],
    sections: [
      {
        heading: "団地が建ってからの年数と、畳の替えどき",
        body: [
          "都営高砂四丁目アパートは1,011戸。葛飾区の都営住宅の中で、いちばん戸数の多い団地です。建ってから15年ほどになり、畳の芯も、替えどき（10〜20年）に入っています。",
          "都営高砂一丁目アパートは、1967年度に建ちました。畳を替える前に、踏んできしむ所が無いかを確かめてください。床板と根太は、東京都が直す所です。",
        ],
        table: {
          head: ["畳のようす", "直し方", "6畳の費用"],
          rows: [
            ["色が変わっただけ。替えてから2〜3年", "裏返し", sixMatPrice(URA)],
            ["い草のくずが服に付く。踏んでも沈まない", "表替え", sixMatPrice(CHINA)],
            ["踏むと沈む。畳のあいだに段差がある", "芯から新調", sixMatPrice(NEW)],
            ["歩くと、畳の下がきしむ", "先に窓口へ連絡。床が直ってから、畳を替える", "—"],
          ],
        },
      },
      danchi("takasago", "高砂の都営住宅", [
        ["高砂四丁目アパート", "高砂4丁目", "1,011戸", "2008〜2011年度"],
        ["高砂一丁目アパート", "高砂1丁目", "132戸", "1967年度"],
      ]),
      {
        heading: "団地のほかの住まいで、先に確かめること",
        list: [
          `分譲マンション：高砂に${M.takasago.all}棟。工事の届け出と、作業できる時間を、管理人さんに聞いておく（[マンションの和室](/column/katsushika-manshon-tatami)）`,
          "一戸建て：1階と2階で畳の傷み方が違うので、部屋ごとに、裏返しか表替えかを決める",
          "貸しているアパート：畳・襖・網戸を、同じ日に見る（[葛飾区の原状回復](/area/katsushika/restoration)）",
        ],
      },
      care([
        ["高砂", "高砂1〜5丁目"],
        ["柴又", "高砂6〜8丁目"],
      ]),
    ],
    faqs: [
      { q: "都営住宅の床がきしみます。畳を替えれば直りますか？", a: "直りません。きしむのは、畳の下の床板か根太です。都営住宅では東京都が直す所なので、JKK東京お客さまセンター（修繕）0570-03-0072 に、先に連絡してください。" },
      { q: "網戸や襖だけでも頼めますか？", a: "はい。網戸も襖も、1枚からお見積もりします。畳も気になっていれば、同じ日に見るほうが、伺う回数が減ります。" },
      { q: "子どもの部屋の畳は、何がいいですか？", a: "食べこぼしやおもらしを拭くなら、和紙か樹脂の畳表が扱いやすいです。い草は、水拭きをくり返すと傷みます。違いは[赤ちゃん・子どもの部屋の畳](/column/tatami-for-baby-child)にまとめています。" },
      { q: "昼間は仕事で、家にいません。", a: "引き取るときと、敷き戻すときに、立ち会いをお願いしています。ご都合のよい日と時間を、フォームに書いてください。合わせられるかをお返事します。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-house-01.jpg`, alt: "板の床の部屋に続く和室" },
    relatedServices: [W_OMOTEGAE, W_URAGAESHI, W_FUSUMA, W_AMIDO],
    relatedPages: [PUBLIC, KAIGO],
    sources: [SOURCES.toei],
    nearby: ["shibamata", "aoto", "okudo"],
  }),

  aoto: town("aoto", {
    description: `葛飾区青戸（青砥駅）の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。URの青戸第一〜第五や都営住宅の部屋、和室を板の床に替えるときに建物ごとに違う決まり、壁紙と床の費用までまとめました。見積もりは無料です。`,
    answer: [
      `青戸1〜8丁目の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "和室を板の床に替える工事もお受けします。分譲マンションには音の決まりがあり、URと都営住宅では自由に替えられないので、工事の前に確かめることがあります。",
    ],
    prices: [
      { row: CHINA, when: "団地の部屋、貸している部屋" },
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: FLOOR_NEW, when: "和室を板の床に替えるとき。下地は別に見積もる" },
      { row: CUSHION, when: "ビニルの床。水拭きができる" },
      { row: WALL, when: "砂壁や、古い壁紙を張り替えるとき" },
    ],
    sections: [
      {
        heading: "和室を板の床に替える前に、建物ごとに違うこと",
        table: {
          head: ["住まい", "先に確かめること"],
          rows: [
            ["一戸建て", "畳の下の床板を、そのまま下地に使えるか。廊下や隣の部屋と、高さをそろえられるか"],
            [`分譲マンション（青戸に${M.aoto.all}棟）`, "床の材料に、下の階への音の決まりがあるか。管理組合に、工事の届けを出す"],
            ["UR・都営住宅", "工事の前に、窓口に確かめる。都営住宅では申請が要り、体の障害などの事情があるときに限られる"],
            ["民間の賃貸", "持ち主の了解と、退去のときに畳へ戻す約束があるか"],
          ],
        },
        after: [
          `6畳の床は、板の床で${countPrice(FLOOR_NEW, 9.3)}、ビニルの床で${countPrice(CUSHION, 9.3)}が目安です。畳の厚み（5〜6cm）を埋める下地と、古い畳の処分は、別にお見積もりします。`,
          "申請が通らないときに、畳の上に板やマットを敷くのは、すすめません。あいだに湿気がこもり、畳にカビが出やすくなります。",
        ],
      },
      danchi(
        "aoto",
        "青戸のURと都営住宅",
        [
          ["青戸三丁目アパート", "青戸3丁目", "300戸", "1975〜1990年度"],
          ["青戸四丁目アパート", "青戸4丁目", "47戸", "1981年度"],
          ["青戸三丁目第２アパート", "青戸3丁目", "20戸", "1980年度"],
          ["青戸八丁目アパート", "青戸8丁目", "20戸", "1980年度"],
        ],
        ["URの賃貸は、青戸第一・第三・第五（青戸3丁目）と、青戸第二・第四（青戸4丁目）の5つがあります。URでは、畳表の取替えと襖紙は住んでいる人、腐った畳の芯はURの負担です。"],
      ),
      care([
        ["青戸", "青戸4・5・7・8丁目と、2・3・6丁目の大部分"],
        ["立石", "青戸1丁目と、2・3・6丁目の一部"],
      ]),
    ],
    faqs: [
      { q: "駅は「青砥」ですが、「青戸」のことですか？", a: "はい。駅の名前は青砥、町の名前は青戸です。青戸1〜8丁目の全部に伺います。" },
      { q: "畳の表替えと、壁紙の張替えを一緒に頼めますか？", a: `はい。壁紙を先に張り、畳を最後に敷きます。6畳の壁紙（壁だけ）と、国産のい草の表替えで、${sumPrice([[WALL, 30], [IGUSA, 6]])}が目安です。` },
      { q: "URの部屋の畳が、沈みます。", a: "芯が腐っているときは、URが直すことになっています。畳を替える前に、管轄の住まいセンターか、管理サービス事務所に連絡してください。表だけが傷んでいるなら、直接ご依頼いただけます。" },
      { q: "床を替えた部屋に、畳も少し残せますか？", a: "はい。部屋の一角だけに、縁の無い畳を敷く方法があります。板の床と高さをそろえておくと、つまずきません。" },
    ],
    contactTopic: "interior",
    image: { src: `${I}/interior-completed-ldk-01.jpg`, alt: "木目の床に張り替えた部屋" },
    relatedServices: [W_OMOTEGAE, W_INTERIOR, W_HERINASHI, W_FUSUMA],
    relatedPages: [{ label: "和室リフォーム", href: "/interior/house-renovation" }, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList, SOURCES.ur],
    nearby: ["tateishi", "takasago", "ohanajaya"],
  }),

  tateishi: town("tateishi", {
    description: `葛飾区立石・東立石の畳替え。店の座敷に向く、水拭きのできる樹脂の畳は1枚${unitPrice(RESIN)}、住まいの表替えは1枚${unitPrice(CHINA)}（税込の目安）。休みの日の使い方、急な階段の2階の和室、団地の部屋までまとめました。`,
    answer: [
      `立石1〜8丁目と、東立石1〜4丁目の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、店の座敷に向く樹脂の畳表は${unitPrice(RESIN)}です（税込の目安）。`,
      "店の座敷は、席を半分ずつ替えれば、休みを長く取らずに済みます。使う日と、席の数を先にお知らせください。",
    ],
    prices: [
      { row: RESIN, when: "お店の座敷。水拭きができる" },
      { row: HERI_RESIN, when: "小上がり。汚れた1枚だけを替えられる" },
      { row: IGUSA, when: "店の上の住まい、一戸建ての和室" },
      { row: CHINA, when: "貸している部屋、団地の部屋" },
      { row: FUSUMA, when: "座敷の仕切り、押入れ" },
    ],
    sections: [
      {
        heading: "店の座敷と、店の上の住まい",
        table: {
          head: ["場所", "合う畳", "気をつけること"],
          rows: [
            ["小上がり・掘りごたつの席", `縁の無い樹脂の半畳（1枚${unitPrice(HERI_RESIN)}）`, "人が座る端から擦れる。傷んだ1枚だけを入れ替えられるように、同じ大きさにそろえる"],
            ["個室の座敷", `縁の付いた樹脂の畳（1枚${unitPrice(RESIN)}）`, "油と飲み物は、その日のうちに拭く。上に敷くござは、消防の決まりで、燃えにくい「防炎物品」を選ぶ"],
            ["店の2階の住まい", `国産のい草（1枚${unitPrice(IGUSA)}）`, "階段の幅と、曲がり角。1畳の畳が曲がりにくいときは、外の窓から入れることもある"],
          ],
        },
        after: [
          "京成立石駅の北口では、2025年8月に、再開発の建物の工事が始まりました。駅の近くへは、車を停められる所を先に決めてから伺います。",
          "広さごとの費用は、[店舗・飲食店の畳](/business/store)にまとめています。",
        ],
      },
      {
        heading: "住まいの畳で、先に確かめること",
        body: [`立石と東立石の分譲マンションは${M.tateishi.all}棟、そのうち${M.tateishi.old}棟が、建ってから30年以上たっています（令和4年6月、葛飾区の調査）。`],
        list: [
          "分譲マンション：工事の届け出と、畳の厚み（[マンションの和室](/column/katsushika-manshon-tatami)）",
          "一戸建て：部屋ごとの大きさの違い。1階の畳を上げて、床板の色も見る",
          "店と住まいが一緒の建物：店の営業中に、階段を使えるか",
        ],
      },
      danchi(
        "tateishi",
        "立石・東立石の都営住宅と公社の住宅",
        [["立石六丁目アパート", "立石6丁目", "176戸", "1996〜1999年度"]],
        ["公社（JKK東京）の賃貸は、本田川端町住宅（東立石4丁目、94戸、1957〜1958年）があります。公社の一般賃貸では、畳の芯の交換は、長く住んでいる人から順に公社が案内しています。"],
      ),
      care([
        ["立石", "立石の全部"],
        ["東四つ木", "東立石の全部"],
      ]),
    ],
    faqs: [
      { q: "定休日の1日だけで、座敷の畳を替えられますか？", a: "枚数の少ない表替えなら、その日のうちに敷き戻せることもありますが、お約束はしていません。休みの前の晩に引き取れるか、半分ずつ2回に分けるかで、席を止める時間を短くします。" },
      { q: "階段が急で、狭い2階の和室です。", a: "畳は1枚ずつ運びます。階段の幅と、踊り場の写真を送ってください。曲がりきれないときは、窓から出し入れするか、半畳の畳に作り替える方法をお伝えします。" },
      { q: "襖が重くて、開け閉めしにくいです。", a: "敷居の溝がすり減っているか、紙を何度も重ねて重くなっています。伺ったときに、敷居と襖の両方を見ます。張替えのついでに直せることもあります。" },
      { q: "店を閉めるので、座敷を元に戻したいです。", a: "契約書の、戻す範囲が書かれた所を先に見せてください。畳を外すだけか、床から作り直すかで、費用が変わります（[店舗・事務所の原状回復](/restoration/store)）。" },
    ],
    contactTopic: "business",
    image: { src: `${I}/interior-store-workers-01.jpg`, alt: "店の棚と壁を仕上げる作業" },
    relatedServices: [W_OMOTEGAE, W_HERINASHI, W_FUSUMA, W_INTERIOR],
    relatedPages: [{ label: "店舗・飲食店の畳", href: "/business/store" }, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.jkkList, SOURCES.jkk, KATSUSHIKA_SOURCES.tateishi],
    nearby: ["yotsugi", "aoto", "okudo"],
  }),

  yotsugi: town("yotsugi", {
    description: `葛飾区四つ木・東四つ木の畳替え。空いた実家の和室を売る・貸す前にどこまで直すか、6畳の費用でくらべました。表替えは1枚${unitPrice(CHINA)}、芯からの新調は${unitPrice(NEW)}（税込の目安）。見積もりは無料です。`,
    answer: [
      `四つ木1〜5丁目と、東四つ木1〜4丁目の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、芯から作り替える新調は${unitPrice(NEW)}です（税込の目安）。`,
      "空いている家は、売り方や貸し方が決まってから直すほうが、むだがありません。取り壊す家や、直さずに売る家の畳は、替えなくてよいこともあります。",
    ],
    prices: [
      { row: CHINA, when: "売る前、貸す前の部屋" },
      { row: NEW, when: "長く空いていて、芯が傷んだ部屋" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
      { row: SHOJI, when: "破れた障子" },
      { row: WALL, when: "黄ばんだ壁紙" },
    ],
    sections: [
      {
        heading: "空いた実家の和室を、どこまで直すか",
        body: ["6畳の和室に、押入れの襖が2枚、障子が2枚ある部屋の目安です。"],
        table: {
          head: ["これからの使い方", "直すところ", "費用"],
          rows: [
            ["取り壊す。直さずに売る", "直さない。片づけて、風を通しておく", "—"],
            ["住む人が替わるので、見た目を整える", "畳の表替え、襖と障子の張替え", sumPrice([[CHINA, 6], [FUSUMA, 2], [SHOJI, 2]])],
            ["貸す。壁紙も新しくする", "上の3つと、壁紙（壁だけ）", sumPrice([[CHINA, 6], [FUSUMA, 2], [SHOJI, 2], [WALL, 30]])],
            ["芯まで傷んでいて、住む・貸す", "畳を芯から新調、襖と障子の張替え", sumPrice([[NEW, 6], [FUSUMA, 2], [SHOJI, 2]])],
          ],
        },
        after: [
          "売るときは、直す前に不動産会社へ、「畳は替えたほうがよいか」を聞いてください。写真を撮る日が決まると、工事の日も決めやすくなります（[家を売る前の畳と襖](/purpose/before-property-sale)）。",
        ],
      },
      {
        heading: "長く閉めきっていた家で、畳を上げて見る所",
        steps: [
          "窓を開けて、風を通します。押入れと、北側の部屋からです。",
          "畳を1枚上げて、裏の色と、床板の色を見ます。黒い点はカビ、白い粉は虫のことがあります。",
          "床板を足で押して、沈む所が無いかを確かめます。沈む所には、乗らないでください。",
          "畳が波打っていたら、芯が湿気を吸っています。表替えではなく、新調の見積もりになります。",
        ],
        after: ["床板まで傷んでいるときは、写真を撮ってお伝えし、直す範囲と費用を決めてから続けます。"],
      },
      danchi(
        "yotsugi",
        "東四つ木の都営住宅とUR",
        [
          ["東四つ木四丁目アパート", "東四つ木4丁目", "200戸", "1992年度"],
          ["東四つ木二丁目アパート", "東四つ木2丁目", "52戸", "1982年度"],
        ],
        ["URの賃貸は、東四ツ木二丁目、東四ツ木二丁目第二、アクシス東四つ木があります。"],
      ),
      care([["東四つ木", "四つ木と東四つ木の全部"]]),
    ],
    faqs: [
      { q: "遠くに住んでいて、立ち会えません。", a: "鍵をお預かりするか、キーボックスを使って伺います。工事の前と後の写真をお送りします。見積もりは、部屋の写真と枚数から、先に概算をお伝えできます。" },
      { q: "親の荷物が残っています。片づけも頼めますか？", a: "家の荷物の片づけは、お受けしていません。畳や襖を替える部屋だけ、先に空けておいてください。古い畳は、工事と一緒に引き取れます。" },
      { q: "分譲マンションの部屋を、相続しました。", a: `四つ木と東四つ木の分譲マンションは${M.yotsugi.all}棟あります（令和4年6月、葛飾区の調査）。貸すか売るかの前に、工事の届け出と、床の材料の決まりを、管理組合に確かめておくと、直し方を決めやすくなります。` },
      { q: "古い畳だけ、捨ててもらえますか？", a: "引き取りは、畳替えと一緒のときにお受けしています。捨てるだけのときは、葛飾区の粗大ごみで1畳1,300円です（[葛飾区で畳を処分するには](/column/katsushika-tatami-shobun)）。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-rental-01.jpg`, alt: "押入れのある、空いた和室" },
    relatedServices: [W_OMOTEGAE, W_SHINCHOU, W_FUSUMA, W_RESTORATION],
    relatedPages: [{ label: "家を売る前の畳と襖", href: "/purpose/before-property-sale" }, SHOBUN],
    sources: [KATSUSHIKA_SOURCES.urList, SOURCES.katsushikaBulkyList],
    nearby: ["tateishi", "horikiri", "shinkoiwa"],
  }),

  horikiri: town("horikiri", {
    description: `葛飾区堀切・東堀切・小菅の畳替え。1階の和室のカビで、表替えで済むか、芯から替えるかの見分け方と費用をまとめました。表替えは1枚${unitPrice(CHINA)}、新調は${unitPrice(NEW)}（税込の目安）。団地の部屋、襖と障子もご相談ください。`,
    answer: [
      `堀切・東堀切・小菅の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、芯から作り替える新調は${unitPrice(NEW)}です（税込の目安）。`,
      "1階の和室のカビは、畳を替えるだけでは止まりません。床板と押入れの湿りを先に見て、湿気の元を直してから、新しい畳を入れます。",
    ],
    prices: [
      { row: CHINA, when: "表の面だけが傷んだ畳" },
      { row: NEW, when: "裏までカビが回った畳" },
      { row: WASHI, when: "色を長く保ちたい部屋。湿気の元を直してから" },
      { row: FUSUMA, when: "押入れの襖" },
      { row: SHOJI_STRONG, when: "結露する窓の障子" },
    ],
    sections: [
      {
        heading: "1階の和室のカビは、裏を見て決める",
        table: {
          head: ["畳を上げて見たようす", "直し方", "6畳の費用"],
          rows: [
            ["表の面に、うすく粉のようなカビ。裏はきれい", "乾かして掃除をする。色が残るなら、表替え", `表替え ${sixMatPrice(CHINA)}`],
            ["裏の面に、黒い点が広がっている", "芯から新調。床板も拭いて乾かす", `新調 ${sixMatPrice(NEW)}`],
            ["床板が黒く、湿っている", "先に湿気の元を直す。床下の風の通り道、雨漏り、水道の漏れ", "直す所を見てから見積もり"],
          ],
        },
        after: ["カビの掃除の順番と、素材ごとの違いは、[畳のカビ](/problems/tatami-mold)で説明しています。カビに効くと書かれた薬を使う前に、目立たない所で試してください。"],
      },
      {
        heading: "堀切の住まいごとに、先に確かめること",
        body: [`堀切・東堀切・小菅の分譲マンションは${M.horikiri.all}棟。その半分近い${M.horikiri.old}棟が、建ってから30年以上たっています（令和4年6月、葛飾区の調査）。`],
        list: [
          "一戸建てとアパートの1階：床下の換気口を、物でふさいでいないか",
          "マンションの北側の部屋：窓の結露が、畳や障子の下のほうを濡らしていないか",
          "何年も敷いたままのカーペット：めくると、下の畳にカビが出ていることが多い",
        ],
      },
      danchi(
        "horikiri",
        "堀切・東堀切・小菅の都営住宅とUR・公社",
        [
          ["東堀切二丁目第３アパート", "東堀切2丁目", "161戸", "2008年度"],
          ["東堀切二丁目第４アパート", "東堀切2丁目", "147戸", "2013年度"],
          ["東堀切三丁目アパート", "東堀切3丁目", "144戸", "1984年度"],
          ["東堀切二丁目第２アパート", "東堀切2丁目", "109戸", "1987〜1988年度"],
          ["小菅三丁目アパート", "小菅3丁目", "58戸", "1978年度"],
        ],
        ["URの賃貸は、エステート堀切、メゾン堀切七丁目、メゾン堀切八丁目、エステート東堀切の4つ。公社の賃貸は、リバーブリーズ綾瀬（小菅1丁目）があります。"],
      ),
      care([
        ["堀切", "小菅の全部、堀切2〜6丁目と、1丁目の大部分"],
        ["お花茶屋", "東堀切の全部、堀切7・8丁目"],
        ["東四つ木", "堀切1丁目1番"],
      ]),
    ],
    faqs: [
      { q: "和紙や樹脂の畳に替えれば、カビは出なくなりますか？", a: "出なくなるとは言えません。い草より出にくくても、ほこりや汚れが残っていれば、カビは生えます。床板が湿っている部屋では、畳の素材より先に、湿気の元を直します。" },
      { q: "小菅にも来てもらえますか？", a: "はい。小菅1〜4丁目の全部に伺います。小菅の都営住宅と、公社のリバーブリーズ綾瀬の部屋も、住んでいる人が替える畳と襖は、直接ご依頼いただけます。" },
      { q: "カビた畳は、触っても平気ですか？", a: "マスクと手袋をして、窓を開けてから触ってください。ぜんそくやアレルギーのある方は、ほかの方に代わってもらうほうが安心です。" },
      { q: "1枚だけカビています。その1枚だけ替えられますか？", a: "はい。窓ぎわや、家具の裏の1枚だけのこともあります。まわりの畳も1枚上げて、裏を見てから決めます。" },
    ],
    contactTopic: "shinchou",
    image: { src: `${R}/restoration-floor-repair-01.jpg`, alt: "床を直す作業" },
    relatedServices: [W_SHINCHOU, W_OMOTEGAE, W_FUSUMA, W_SHOJI],
    relatedPages: [{ label: "畳にカビが生えた", href: "/problems/tatami-mold" }, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList, KATSUSHIKA_SOURCES.jkkList, SOURCES.tokyoIndoor],
    nearby: ["ohanajaya", "yotsugi", "kameari"],
  }),

  ohanajaya: town("ohanajaya", {
    description: `葛飾区お花茶屋・白鳥・宝町の畳替え。高齢の親の部屋のつまずきを減らす直し方と、介護保険が使える工事、町ごとの相談先をまとめました。表替えは1枚${unitPrice(CHINA)}、襖は1枚${unitPrice(FUSUMA)}（税込の目安）です。`,
    answer: [
      `お花茶屋・白鳥・宝町の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、襖は1枚${unitPrice(FUSUMA)}です（税込の目安）。`,
      "親の部屋で、敷居につまずく、畳のへりに足が引っかかるときは、畳の厚みを敷居にそろえて作り直します。床を替える工事は、介護保険の対象になることがあります。",
    ],
    prices: [
      { row: IGUSA, when: "寝る部屋、客間の標準" },
      { row: HERI_WASHI, when: "縁の段差を無くしたい部屋。色も選べる" },
      { row: NEW, when: "厚みを敷居にそろえて、作り直すとき" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
      { row: CUSHION, when: "車いすや歩行器を使う部屋の床" },
    ],
    sections: [
      {
        heading: "高齢の親の部屋の、つまずきを減らす",
        table: {
          head: ["気になること", "直し方", "介護保険"],
          rows: [
            ["敷居や廊下との段差", "畳の厚みを敷居にそろえて作る。段差に、斜めの板を付ける", "段差を無くす工事は対象になることがある"],
            ["畳のへりが、ほつれて引っかかる", "畳の縁を新しくする。または、縁の無い畳にする", "古くなった畳を替えるだけの工事は、対象にならない"],
            ["車いす・歩行器で動きにくい", "畳を、板かビニルの床に替える", "対象になる（工事の前に申請）"],
            ["布団からの立ち上がりが、つらい", "ベッドに替える。脚の下に板を敷いて、畳のへこみを減らす", "ベッドは、住宅改修ではなく福祉用具。ケアマネジャーに相談する"],
          ],
        },
        after: ["認定を受けていない方でも、65歳以上で、区が必要と認めたときに使える助成があります。[使える制度のくらべ方](/area/katsushika/kaigo-jutaku-kaishu)と、[高齢の方の部屋の畳](/purpose/elderly-friendly-room)をご覧ください。"],
      },
      care([
        ["お花茶屋", "お花茶屋の全部、白鳥1・2丁目と、3丁目の一部"],
        ["青戸", "白鳥4丁目と、3丁目の一部"],
        ["立石", "宝町2丁目と、1丁目の大部分"],
        ["堀切", "宝町1丁目3〜5番"],
      ]),
      {
        heading: "マンションと一戸建ての、確かめること",
        body: [`お花茶屋・白鳥・宝町の分譲マンションは${M.ohanajaya.all}棟。そのうち${M.ohanajaya.old}棟が、建ってから30年以上たっています（令和4年6月、葛飾区の調査）。`],
        list: [
          "マンション：薄い畳（2〜3cm）が入っていないか。工事の届け出（[マンションの和室](/column/katsushika-manshon-tatami)）",
          "一戸建て：2階の部屋は、階段の幅。1階は、敷居の減りと床の沈み",
          "色を替えたい部屋：和紙と樹脂の畳は、色を選べる。見本は、朝と夜の光で見る（[色のある畳](/services/color-tatami)）",
        ],
      },
      danchi("ohanajaya", "お花茶屋・白鳥の都営住宅", [
        ["お花茶屋三丁目アパート", "お花茶屋3丁目", "225戸", "1982年度"],
        ["白鳥一丁目アパート", "白鳥1丁目", "142戸", "1985年度"],
        ["白鳥四丁目アパート", "白鳥4丁目", "126戸", "1983年度"],
        ["白鳥三丁目第５アパート", "白鳥3丁目", "125戸", "1987年度"],
      ]),
    ],
    faqs: [
      { q: "ケアマネジャーに相談する前に、見積もりだけ取れますか？", a: "はい。見積もりは無料です。ただし、介護保険を使うときは、区の確認書が届くまで、工事を始められません。先に工事をすると、支給されなくなります。" },
      { q: "親が部屋で寝ているので、長くは空けられません。", a: "表替えは、引き取ってから翌日〜2日ほどで敷き戻します。そのあいだ、別の部屋で休めるようにしておいてください。半分ずつ替える方法もあります。" },
      { q: "白鳥と宝町も、伺う町に入っていますか？", a: "はい。白鳥1〜4丁目、宝町1〜2丁目の全部に伺います。" },
      { q: "畳の色を替えると、ちがう部屋のように見えますか？", a: "壁や襖の色で見え方が変わります。畳だけを灰色や墨色にすると、古い襖の黄ばみが目立つことがあるので、襖の写真も一緒に送ってください。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${T}/tatami-room-modern-01.jpg`, alt: "座卓を置いた、縁のある畳の和室" },
    relatedServices: [W_OMOTEGAE, W_HERINASHI, W_FUSUMA, W_INTERIOR],
    relatedPages: [KAIGO, { label: "高齢の方の部屋の畳", href: "/purpose/elderly-friendly-room" }],
    sources: [SOURCES.kaigo],
    nearby: ["horikiri", "kameari", "aoto"],
  }),

  shinkoiwa: town("shinkoiwa", {
    description: `葛飾区新小岩・東新小岩・西新小岩の畳替え。貸している部屋の間取りごとの費用（1R ${unitPrice(ONE_ROOM)}）、店の座敷、865戸の都営西新小岩一丁目アパートの部屋で先に確かめることをまとめました。表替えは1枚${unitPrice(CHINA)}です。`,
    answer: [
      `新小岩・東新小岩・西新小岩の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、襖は1枚${unitPrice(FUSUMA)}です（税込の目安）。`,
      `貸している部屋は、畳・襖・壁紙をまとめて直せます。畳を含む1Rで${unitPrice(ONE_ROOM)}、和室が2部屋ある2DKで${unitPrice(TWO_DK)}が目安です。`,
    ],
    prices: [
      { row: CHINA, when: "貸している部屋、団地の部屋" },
      { row: ONE_ROOM, when: "畳・襖・壁紙の一部をまとめて" },
      { row: TWO_DK, when: "和室が2部屋ある部屋を、まとめて" },
      { row: RESIN, when: "商店街の店の座敷" },
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: FUSUMA, when: "押入れと、部屋の仕切り" },
    ],
    sections: [
      {
        heading: "貸している部屋を、続けて直すとき",
        body: [`新小岩・東新小岩・西新小岩の分譲マンションは${M.shinkoiwa.all}棟。葛飾区の調査を、このページの分け方で数えると、区内の12の地域でいちばん多い数です。`],
        table: {
          head: ["間取り", "直すところ", "費用"],
          rows: [
            ["1R（畳を含む）", "畳の表替え、襖、壁紙の一部", unitPrice(ONE_ROOM)],
            ["1LDK", "壁紙、床の傷み、建具", unitPrice(ONE_LDK)],
            ["2DK（和室2部屋）", "畳12枚、襖、障子、壁紙", unitPrice(TWO_DK)],
            ["畳と襖だけ（6畳と、襖4枚）", "畳の表替え、襖の張替え", sumPrice([[CHINA, 6], [FUSUMA, 4]])],
          ],
        },
        after: [
          "同じ建物の何部屋かが続けて空くときは、部屋番号と空く日を並べて送ってください。伺う回数が減るように、順番を組みます。前と後の写真を付けた報告書をお出しします（[管理会社の方へ](/business/property-management)）。",
        ],
      },
      danchi(
        "shinkoiwa",
        "新小岩の都営住宅とUR・公社",
        [
          ["西新小岩一丁目アパート", "西新小岩1丁目", "865戸", "1977年度"],
          ["西新小岩三丁目アパート", "西新小岩3丁目", "298戸", "1976〜2012年度"],
          ["東新小岩一丁目アパート", "東新小岩1丁目", "78戸", "2016年度"],
          ["西新小岩二丁目アパート", "西新小岩2丁目", "55戸", "1979年度"],
        ],
        [
          "西新小岩一丁目アパートは、建ってから50年近くたちます。畳の芯を最後に替えた年が分からないときは、伺ったときに1枚上げて確かめます。",
          "URの賃貸は、西新小岩リバーハイツ（西新小岩2丁目）、エステート東新小岩（東新小岩2丁目）、アーバンライフ東新小岩（東新小岩3丁目）。公社の賃貸は、トミンハイム東新小岩六丁目があります。",
        ],
      ),
      {
        heading: "駅の近くの店の座敷",
        body: [
          `水拭きをする座敷には、樹脂の畳表（1枚${unitPrice(RESIN)}）が向きます。商店街の店では、荷物の車が入れる時間が決まっていることがあるので、伺う前に確かめておいてください。`,
        ],
        after: ["席の数ごとの費用と、休みの日の使い方は、[店舗・飲食店の畳](/business/store)にまとめています。"],
      },
      care([
        ["新小岩", "新小岩の全部、西新小岩1・2丁目、東新小岩1〜3丁目の一部"],
        ["奥戸", "西新小岩3〜5丁目、東新小岩4〜8丁目と、1〜3丁目の一部"],
      ]),
    ],
    faqs: [
      { q: "駅の南の、江戸川区の物件も頼めますか？", a: "はい。江戸川区もお受けしています。江戸川区では、業者が外した畳を区の粗大ごみに出せず、家庭から出すときの手数料も1畳2,300円と、葛飾区と違います（[江戸川区のページ](/area/tokyo/edogawa)）。" },
      { q: "次の入居が決まってから、畳を替えるほうがいいですか？", a: "部屋を見に来る人がいるうちは、傷みの目立つ畳だけでも先に替えておくと、写真に写せます。色の変わりが少なければ、入居の日が決まってから替えても間に合います。" },
      { q: "住んでいる部屋の1部屋だけでも、来てもらえますか？", a: "はい。4畳半の1部屋、襖の1枚からお見積もりします。" },
      { q: "借りていた人に、どこまで求められますか？", a: "日焼けなど、ふつうに使って傷んだ畳は、貸している人の負担です。たばこの焦げや、飲み物をこぼした跡は、借りていた人の負担になります。見積もりは、分けて書きます（[原状回復](/restoration/rental)）。" },
    ],
    contactTopic: "restoration",
    image: { src: `${R}/restoration-vacant-check-01.jpg`, alt: "空いた部屋を確かめる人" },
    relatedServices: [W_RESTORATION, W_OMOTEGAE, W_FUSUMA, W_INTERIOR],
    relatedPages: [{ label: "管理会社の方へ", href: "/business/property-management" }, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList, KATSUSHIKA_SOURCES.jkkList, SOURCES.mlit],
    nearby: ["okudo", "yotsugi", "tateishi"],
  }),

  okudo: town("okudo", {
    description: `葛飾区奥戸・細田・鎌倉の畳替え。一戸建ての何部屋かをまとめて替えるときの枚数と費用、部屋ごとの直し方の決め方をまとめました。表替えは国産のい草で1枚${unitPrice(IGUSA)}（税込の目安）。駅から離れた家にも伺います。`,
    answer: [
      `奥戸・細田・鎌倉の全部に伺います。畳の表替えは、国産のい草で1枚${unitPrice(IGUSA)}、中国産なら${unitPrice(CHINA)}です（税込の目安）。`,
      "駅から離れた家でも、1枚の金額は変わりません。何部屋かをまとめると、測る・引き取る・敷き戻すが1回で済みます。",
    ],
    prices: [
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: URA, when: "替えてから2〜3年の部屋" },
      { row: NEW, when: "踏むと沈む部屋" },
      { row: SHOJI, when: "縁側や窓の障子" },
      { row: AMIDO, when: "破れた網戸" },
    ],
    sections: [
      {
        heading: "何部屋かを、まとめて替えるときの費用",
        table: {
          head: ["部屋の組み合わせ", "枚数", "国産のい草で表替え", "使う年数で分けたとき"],
          rows: [
            ["6畳と4畳半", "10.5枚", countPrice(IGUSA, 10.5), `6畳を表替え、4畳半を裏返し：${sumPrice([[IGUSA, 6], [URA, 4.5]])}`],
            ["8畳と6畳", "14枚", countPrice(IGUSA, 14), `8畳を表替え、6畳を裏返し：${sumPrice([[IGUSA, 8], [URA, 6]])}`],
            ["8畳・6畳・4畳半", "18.5枚", countPrice(IGUSA, 18.5), `8畳を表替え、ほかを裏返し：${sumPrice([[IGUSA, 8], [URA, 10.5]])}`],
          ],
        },
        after: ["全部の部屋を、同じ直し方にする必要はありません。毎日使う部屋は表替え、客間は裏返し、と分けると、費用を抑えられます。裏返しができるのは、新しくしてから2〜3年の畳に1回だけです。"],
      },
      {
        heading: "一戸建てで、伺う前にしておくこと",
        list: [
          "部屋ごとに、畳の枚数と、最後に替えた年を書き出す。分からなければ「分からない」で十分です",
          "たんす、仏壇、ピアノのように、2人で動かせない物がある部屋を、先に知らせる",
          "家の前か庭先に、車を停められるかを見ておく",
          "障子と網戸も、破れている枚数を数えておく。同じ日に引き取れます",
        ],
        after: [`分譲マンションは、奥戸・細田・鎌倉を合わせて${M.okudo.all}棟です（令和4年6月、葛飾区の調査）。マンションでは、工事の届け出を先に確かめてください。`],
      },
      danchi("okudo", "奥戸・細田・鎌倉の都営住宅", [
        ["奥戸新町アパート", "奥戸5丁目", "269戸", "1966〜1967年度"],
        ["鎌倉二丁目アパート", "鎌倉2丁目", "105戸", "2014年度"],
        ["奥戸二丁目アパート", "奥戸2丁目", "87戸", "1968年度"],
        ["奥戸一丁目アパート", "奥戸1丁目", "72戸", "1981年度"],
        ["細田二丁目アパート", "細田2丁目", "48戸", "1984年度"],
      ]),
      care([
        ["奥戸", "奥戸の全部"],
        ["高砂", "細田と鎌倉の全部"],
      ]),
    ],
    faqs: [
      { q: "葛飾区の「鎌倉」と「細田」も、伺う町に入っていますか？", a: "はい。鎌倉1〜4丁目、細田1〜5丁目の全部に伺います。神奈川県の鎌倉市とは別の町なので、住所を「葛飾区鎌倉」と書いてください。" },
      { q: "住みながら、3部屋を替えられますか？", a: "はい。1部屋ずつ、家具を隣の部屋へ移しながら進めます。1部屋ごとに、引き取りから敷き戻しまで翌日〜2日ほどです。寝る部屋を最後にすると、休む場所に困りません。" },
      { q: "仏壇は、動かしてもらえますか？", a: "大きさと重さを見てからお答えします。動かせないときは、仏壇の下の畳だけを残して、ほかを替える方法があります。先に写真を送ってください。" },
      { q: "見積もりだけでも、来てもらえますか？", a: "はい。無料です。見積もりのあとに断っても、費用はかかりません。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${S}/shoji-installation-01.jpg`, alt: "障子を入れる作業" },
    relatedServices: [W_OMOTEGAE, W_URAGAESHI, W_SHINCHOU, W_SHOJI, W_AMIDO],
    relatedPages: [PRICE_GUIDE, PUBLIC],
    nearby: ["shinkoiwa", "takasago", "tateishi"],
  }),

  mizumoto: town("mizumoto", {
    description: `葛飾区水元・東水元・西水元・南水元の畳替え。部屋の向きと階で変わる湿気の見方、梅雨の前にしておくこと、都営住宅とUR金町第二の部屋で先に確かめることをまとめました。表替えは1枚${unitPrice(CHINA)}（税込の目安）です。`,
    answer: [
      `水元・東水元・西水元・南水元の全部に伺います。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "公園や川に近い家でも、畳の傷み方は、階と向きと、風の通し方で変わります。1階の北側の部屋から、裏を見ます。",
    ],
    prices: [
      { row: CHINA, when: "団地の部屋、貸している部屋" },
      { row: IGUSA, when: "長く住む部屋の標準" },
      { row: WASHI, when: "日当たりがよく、色が変わりやすい部屋" },
      { row: NEW, when: "1階で、芯まで湿気が回った部屋" },
      { row: AMIDO, when: "虫が入る窓。目の細かい網は別に見積もる" },
    ],
    sections: [
      {
        heading: "部屋の階と向きで変わる、湿気の見方",
        table: {
          head: ["部屋", "起きやすいこと", "畳の選び方と、しておくこと"],
          rows: [
            ["1階の北側", "梅雨のあいだに、裏が湿る", "晴れて乾いた日に窓を開ける。家具は壁から離す。畳を上げて、床板に風を通す"],
            ["1階の南側", "日に焼けて、色が変わる", "窓ぎわはカーテンを引く。和紙の畳表なら、色が変わりにくい"],
            ["2階", "夏の熱と、乾いてできるすき間", "い草で足りる。端がすいたら、芯の縮みを見る"],
            ["団地やマンションの、北側の部屋", "冬の結露で、窓ぎわの1枚だけが傷む", "朝、窓の水を拭く。傷んだ1枚だけを替える"],
          ],
        },
        after: ["季節ごとの手入れは、[畳の手入れ](/guide/tatami-maintenance)に、月ごとの表でまとめています。梅雨の前に替えるなら、4月から5月のうちに頼むと、日を選びやすくなります。"],
      },
      danchi(
        "mizumoto",
        "南水元・西水元の都営住宅とUR",
        [
          ["南水元三丁目アパート", "南水元3丁目", "402戸", "2009〜2015年度"],
          ["南水元一丁目アパート", "南水元1丁目", "305戸", "1980〜1982年度"],
          ["西水元五丁目アパート", "西水元5丁目", "297戸", "1980〜1995年度"],
          ["南水元一丁目第２アパート", "南水元1丁目", "272戸", "1985〜1986年度"],
        ],
        ["URの金町第二は、名前に「金町」と付きますが、場所は南水元3丁目です。"],
      ),
      {
        heading: "一戸建てとマンションで、先に確かめること",
        body: [`水元・東水元・西水元・南水元の分譲マンションは${M.mizumoto.all}棟。そのうち${M.mizumoto.old}棟が、建ってから30年以上たっています（令和4年6月、葛飾区の調査）。`],
        list: [
          "一戸建て：床下の換気口を、植木鉢や物置でふさいでいないか。畳のあいだに、すき間ができていないか",
          "マンション：工事の届け出と、エレベーターに畳が入るか（[マンションの和室](/column/katsushika-manshon-tatami)）",
          "大雨で水につかったとき：片づける前に写真を撮る（[水につかった畳](/problems/tatami-flood-damage)）",
        ],
      },
      care([
        ["水元", "西水元の全部、南水元1・2丁目、水元2丁目と、1・4丁目の一部"],
        ["水元公園", "水元3・5丁目、東水元3〜6丁目、南水元3・4丁目など"],
        ["金町", "東水元1丁目19番と、2丁目の一部"],
      ]),
    ],
    faqs: [
      { q: "三郷市や八潮市の家も、頼めますか？", a: "はい。どちらもお受けしています。市が畳を集めるかどうかが違うので、古い畳の捨て方は、[三郷市](/area/saitama/misato)と[八潮市](/area/saitama/yashio)のページで確かめてください。" },
      { q: "畳のあいだにすき間ができて、虫が心配です。", a: "すき間に細かいごみがたまると、虫の居場所になります。掃除機を畳の目に沿ってかけ、すき間が広い所は、芯の縮みを見ます。直し方は[畳のすき間](/problems/tatami-gap)で説明しています。" },
      { q: "バス通りから入った、細い道の家です。", a: "車が入れる幅かを、先にお知らせください。入れないときは、近くに停めて、畳を1枚ずつ運びます。" },
      { q: "和紙の畳なら、湿気の多い部屋でも平気ですか？", a: "い草よりカビは出にくいですが、床板が湿っている部屋では、和紙の畳でも裏が傷みます。まず、畳を上げて、床板を乾かすことから始めます。" },
    ],
    contactTopic: "omotegae",
    image: { src: `${F}/fusuma-installation-01.jpg`, alt: "襖を入れる作業" },
    relatedServices: [W_OMOTEGAE, W_SHINCHOU, W_AMIDO, W_FUSUMA],
    relatedPages: [{ label: "畳の手入れと、季節ごとの見方", href: "/guide/tatami-maintenance" }, PUBLIC],
    sources: [KATSUSHIKA_SOURCES.urList, SOURCES.tokyoIndoor],
    nearby: ["kanamachi", "kameari", "shibamata"],
  }),
};

export const TOWN_GUIDE_LIST: Guide[] = TOWN_SLUGS.map((slug) => TOWN_GUIDES[slug]);

/** 葛飾区のページ（/area/katsushika）。伺う町・料金・住まいごとに確かめることを1か所にまとめ、町と工事のページへ分ける */
export const WARD_GUIDE: Guide = {
  slug: "katsushika",
  title: "葛飾区の畳屋 葛飾畳店の、伺う町と料金",
  metaTitle: `葛飾区の畳屋・畳張替え｜表替え1枚${unitPrice(CHINA)}。区内の全域に伺います`,
  description: `葛飾区の畳屋、葛飾畳店です。畳の表替えは1枚${unitPrice(CHINA)}、6畳で${sixMatPrice(CHINA)}（税込の目安）。亀有・金町・柴又・新小岩など区内の全部の町に伺います。町ごとの団地とマンション、襖・障子・壁紙の費用もまとめました。`,
  place: "東京都葛飾区",
  answer: [
    `葛飾区の全部の町に伺います。畳の表替えは1枚${unitPrice(CHINA)}、6畳で${sixMatPrice(CHINA)}（税込の目安）。畳を引き取って張り替え、翌日〜2日ほどで敷き戻します。`,
    "畳1枚、襖1枚からお見積もりします（無料）。都営住宅・UR・分譲マンションの部屋、貸している部屋、お店の座敷もお受けします。",
  ],
  pricesFirst: true,
  prices: [
    { row: URA, when: "新しくしてから2〜3年。色が変わっただけの畳" },
    { row: CHINA, when: "貸す部屋、費用を抑えたい部屋" },
    { row: IGUSA, when: "住まいの標準" },
    { row: NEW, when: "踏むと沈む畳を、芯から作り替える" },
    { row: HERI_WASHI, when: "縁の無い半畳の畳に替える" },
    { row: FUSUMA, when: "押入れ、部屋の仕切り" },
    { row: SHOJI, when: "窓の内側の障子" },
  ],
  priceNote: "ここに無い工事と、部屋の広さごとの金額は、[葛飾区の畳の料金](/area/katsushika/guide-tatami-price)にまとめています。",
  sections: [
    {
      heading: "伺う町と、町ごとの住まい",
      body: [
        `葛飾区の分譲マンションは${num(WARD_TOTAL.mansions)}棟で、そのうち${num(WARD_TOTAL.old)}棟が、建ってから30年以上たっています（令和4年6月）。都営住宅は${num(WARD_TOTAL.toeiUnits)}戸です（令和8年3月末）。町の名前から、その町の団地と、先に確かめることを見られます。`,
      ],
      table: {
        head: ["町", "伺う所", "最寄り駅", "分譲マンション", "都営住宅"],
        rows: TOWN_SLUGS.map((slug) => {
          const t = townTotal(slug);
          return [
            `[${TOWNS[slug].name}](${townPath(slug)})`,
            TOWNS[slug].districts.map((x) => `${x.name}${x.chome}`).join("、"),
            TOWNS[slug].stations,
            `${t.mansions}棟（30年以上が${t.old}棟）`,
            `${num(t.toeiUnits)}戸`,
          ];
        }),
      },
    },
    {
      heading: "葛飾区の住まいで、先に確かめること",
      body: ["葛飾区は、一戸建ての割合が23区の平均より高く、持ち家の約35%が、建ってから30年以上たっています（平成30年の調査）。区の面積の半分近くは、満潮の海面より低い土地です。住まいごとに、畳を替える前に見る所が変わります。"],
      table: {
        head: ["住まい・困りごと", "先に確かめること", "くわしいページ"],
        rows: [
          ["都営住宅・UR・公社", "誰が費用を払うか。床が沈むときの窓口", "[都営・UR・公社の畳と襖](/area/katsushika/public-housing)"],
          ["分譲マンション", "工事の届け出、畳の厚み、運ぶ道", "[マンションの和室の畳替え](/column/katsushika-manshon-tatami)"],
          ["要介護・要支援の方がいる家", "床を替える工事は、介護保険の対象。申請は工事の前", "[介護保険で床を替える](/area/katsushika/kaigo-jutaku-kaishu)"],
          ["1階の和室のカビ", "畳を上げて、裏と床板の色を見る", "[畳のカビ](/problems/tatami-mold)"],
          ["大雨で水につかった畳", "片づける前に写真を撮る。区の手数料が減ることがある", "[水につかった畳](/problems/tatami-flood-damage)"],
          ["古い畳を捨てたい", "区の粗大ごみで1畳1,300円。工事と一緒なら引き取れる", "[葛飾区で畳を処分するには](/column/katsushika-tatami-shobun)"],
          ["日が迫っている", "残りの日数で、できる工事が変わる", "[急ぎの畳替え](/area/katsushika/emergency)"],
        ],
      },
    },
    {
      heading: "工事ごとのページ",
      list: [
        "[畳の表替え](/area/katsushika/tatami-omotegae)：芯はそのまま、表と縁を新しくする。5〜8年が目安",
        "[畳の新調](/area/katsushika/tatami-shinchou)：芯から作り替える。沈む畳、裏までカビた畳",
        "[畳の裏返し](/area/katsushika/tatami-uragaeshi)：表を裏にして使う。新しくしてから2〜3年に1回だけ",
        "[縁なし畳・琉球畳](/area/katsushika/herinashi-tatami)：半畳の畳を、向きを変えて敷く",
        "[襖](/area/katsushika/fusuma)・[障子](/area/katsushika/shoji)・[網戸](/area/katsushika/amido)：1枚から張り替える",
        "[壁紙と床](/area/katsushika/interior)：和室を洋室に替える工事も",
        "[原状回復](/area/katsushika/restoration)：貸している部屋の、畳・襖・壁紙をまとめて",
      ],
    },
    {
      heading: "頼んでから、敷き戻すまで",
      steps: [
        "フォームか電話で、町の名前、畳の枚数、いつまでに要るかをお知らせください。写真があれば、先に概算をお返事します。",
        "伺って、畳を1枚上げて芯を見ます。畳表と縁の見本を、部屋に置いて選びます。見積もりは無料です。",
        "工事の日に、畳を引き取ります。表替えは翌日〜2日ほど、新調は測ってから数日かかります。",
        "敷き戻して、すき間と段差を一緒に確かめます。お支払いは、そのあとです。",
      ],
      after: ["くわしい流れと、家具の動かし方は、[ご依頼の流れ](/flow)にまとめています。"],
    },
    {
      heading: "葛飾区の近くにお住まいの方へ",
      body: ["葛飾区は、西が足立区、南が江戸川区と墨田区、東が江戸川を境に松戸市、北が八潮市と三郷市に接しています。どこもお受けしています。古い畳を市や区が集めるか、いくらかかるかは、それぞれ違います。"],
      list: [
        "[足立区](/area/tokyo/adachi)・[江戸川区](/area/tokyo/edogawa)・[墨田区](/area/tokyo/sumida)",
        "[松戸市](/area/chiba/matsudo)・[市川市](/area/chiba/ichikawa)",
        "[三郷市](/area/saitama/misato)・[八潮市](/area/saitama/yashio)",
      ],
      after: ["手数料をくらべた表は、[対応エリア](/area)にあります。"],
    },
  ],
  faqs: [
    { q: "葛飾区の、どの町まで来てもらえますか？", a: "全部の町に伺います。葛飾区の「新宿（にいじゅく）」と「鎌倉」も入っています。新宿区や、神奈川県の鎌倉市とは別の町なので、住所は「葛飾区」から書いてください。" },
    { q: "見積もりだけでも、費用はかかりますか？", a: "かかりません。伺って測るのも、見積書も無料です。見積もりのあとに断っても、費用は要りません。" },
    { q: "畳1枚、襖1枚だけでも頼めますか？", a: "はい。1枚からお見積もりします。ほかに破れた障子や網戸があれば、同じ日に見るほうが、伺う回数が減ります。" },
    { q: "その日のうちに、終わりますか？", a: "表替えと裏返しは、引き取ってから翌日〜2日ほどでお返しします。枚数が少なければ、その日のうちに敷き戻せることもありますが、お約束はしていません。" },
    { q: "支払いは、いつ、どうやってしますか？", a: "工事が終わって、仕上がりを確かめていただいてからです。現金か、銀行の振込でお支払いください。会社や管理会社の方は、請求書でのお支払いもご相談ください。" },
    { q: "古い畳は、持っていってもらえますか？", a: "新調のときは、工事と一緒に引き取れます。費用は、見積書に分けて書きます。区の粗大ごみに自分で出すと、1畳1,300円、持ち込むと700円です。" },
    { q: "どんな会社が来るのですか？", a: `葛飾畳店は、${OPERATOR.locality}${OPERATOR.street.replace(/-.*/, "丁目")}の${OPERATOR.name}が運営しています。会社の情報は、[会社情報](/about)に載せています。` },
    { q: "畳のほかに、給湯器や太陽光の相談もできますか？", a: "同じ会社が、葛飾区で、給湯器の交換と太陽光発電・蓄電池のご相談もお受けしています。それぞれのサイトへは、[会社情報](/about)から移れます。" },
  ],
  sources: [KATSUSHIKA_SOURCES.mansion, KATSUSHIKA_SOURCES.housing, KATSUSHIKA_SOURCES.toeiList, SOURCES.katsushikaBulkyList],
  contactTopic: "omotegae",
  image: { src: `${T}/tatami-craftsman-01.jpg`, alt: "畳の縁を合わせる作業" },
  relatedServices: [W_OMOTEGAE, W_SHINCHOU, W_URAGAESHI, W_HERINASHI, W_FUSUMA, W_SHOJI, W_AMIDO, W_INTERIOR, W_RESTORATION],
  relatedPages: [PRICE_GUIDE, { label: "急ぎの畳替え", href: "/area/katsushika/emergency" }, PUBLIC, KAIGO, MANSHON, SHOBUN, { label: "対応エリアと、近くの市区", href: "/area" }],
  publishedAt: FIRST,
  updatedAt: CHECKED,
};
