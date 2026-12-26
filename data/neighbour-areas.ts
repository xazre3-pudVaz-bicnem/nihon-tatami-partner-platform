import { countPrice, sixMatPrice, sumPrice, unitPrice, type Guide, type GuideLink, type GuideSource, type GuideTable } from "@/lib/guide";
import { TOWNS, TOWN_SLUGS } from "@/data/katsushika-facts";
import { SOURCES } from "@/data/problems-tatami";

/**
 * 対応エリア（/area）、葛飾区の近くの7市区（/area/tokyo/adachi など）、都県（/area/tokyo・/area/chiba・/area/saitama）のページ。
 * 葛飾区のページは data/katsushika-areas.ts。
 *
 * 地名だけを替えた写しにしない。市や区ごとに本当に違うのは「古い畳の捨て方と手数料」と「都営住宅の数」なので、それを中心に書く。
 * 下の数字は、2026-12-26 に市・区・都の公式ページで確かめた。直しどき：
 * - 江戸川区 2026年10月1日の手数料、墨田区 2026年10月19日の一覧表。どちらも改定されたら直す
 * - 松戸市は 2027年4月1日に、施設へ持ち込む粗大ごみの手数料が変わる（畳は、もともと市で扱わない）
 * - 都営住宅の戸数は、毎年3月31日現在の一覧が公開される
 */
const CHECKED = "2026-12-26";
const FIRST = "2026-06-21";
const T = "/images/nihon-tatami/tatami";
const F = "/images/nihon-tatami/fusuma";
const S = "/images/nihon-tatami/shoji";

const URA = "畳 裏返し";
const CHINA = "畳 表替え（中国産い草）";
const IGUSA = "畳 表替え（国産い草・機械すき）";
const NEW = "畳 新調（建材床・国産い草）";
const RESIN = "畳 表替え（樹脂畳）";
const FUSUMA = "ふすま張替え（量産紙）";
const SHOJI = "障子張替え（普通紙）";

const toei = (ward: string, key: string): GuideSource => ({
  label: `東京都住宅政策本部「都営住宅団地一覧 ${ward}」（令和8年3月31日現在、PDF）`,
  url: `https://www.juutakuseisaku.metro.tokyo.lg.jp/documents/d/juutakuseisaku/toju_${key}_080331`,
});

const CITY_SOURCES = {
  adachi: [
    { label: "足立区「粗大ごみの出し方」", url: "https://www.city.adachi.tokyo.jp/seso/kurashi/kankyo/gomi-wakekata/sodai.html" },
    { label: "足立区「粗大ごみ処理手数料の一覧」（PDF）", url: "https://www.city.adachi.tokyo.jp/documents/46173/gomihp.pdf" },
    toei("足立区", "adachi"),
  ],
  edogawa: [
    { label: "江戸川区「粗大ごみの申し込み」", url: "https://www.city.edogawa.tokyo.jp/e025/kurashi/gomi_recycle/kategomi/sodai_mosikomi.html" },
    { label: "江戸川区「粗大ごみ品目一覧」（令和8年10月1日、PDF）", url: "https://www.city.edogawa.tokyo.jp/documents/6094/sodaihinmokuichiran20261001.pdf" },
    { label: "江戸川区「品目別の出し方 た行」", url: "https://www.city.edogawa.tokyo.jp/e025/kurashi/gomi_recycle/kategomi/hinmoku/ta.html" },
    toei("江戸川区", "edogawa"),
  ],
  sumida: [
    { label: "墨田区「粗大ごみの出し方」", url: "https://www.city.sumida.lg.jp/kurashi/gomi_recycle/kateikei/gomi_dashikata/sodaidasu/index.html" },
    { label: "墨田区「粗大ごみ処理手数料の品目表」（令和8年10月19日、PDF）", url: "https://www.city.sumida.lg.jp/kurashi/gomi_recycle/kateikei/gomi_dashikata/sodaidasu/index.files/hinnmoku_081019.pdf" },
    toei("墨田区", "sumida"),
  ],
  matsudo: [
    { label: "松戸市「家庭ごみの分別早見表 た行」", url: "https://www.city.matsudo.chiba.jp/kurashi/gomi_shinyou/hayamihyou/ta-gyo.html" },
    { label: "松戸市「粗大ごみ」", url: "https://www.city.matsudo.chiba.jp/kurashi/gomi_shinyou/wakekatadashikata/sodaigomi/index.html" },
  ],
  ichikawa: [
    { label: "市川市「大型ごみの出し方」", url: "https://www.city.ichikawa.lg.jp/page/4312.html" },
    { label: "市川市「大型ごみの手数料の一覧」（PDF）", url: "https://www.city.ichikawa.lg.jp/uploaded/attachment/56513.pdf" },
    { label: "市川市「クリーンセンターへの持ち込み」", url: "https://www.city.ichikawa.lg.jp/page/2788.html" },
  ],
  misato: [
    { label: "三郷市「家庭ごみの分別の冊子」（PDF）", url: "https://www.city.misato.lg.jp/material/files/group/20/bunbetsusasshi.pdf" },
    { label: "三郷市「粗大ごみの出し方」", url: "https://www.city.misato.lg.jp/soshiki/shiminseikatsu/kurinraifu/10/774.html" },
  ],
  yashio: [{ label: "八潮市「粗大ごみの出し方」（2026年10月9日更新）", url: "https://www.city.yashio.lg.jp/kurashi/gomi_kankyo/recycle/sodaigomi_dashikata.html" }],
} as const satisfies Record<string, readonly GuideSource[]>;

export type NeighbourSlug = keyof typeof CITY_SOURCES;
export type PrefectureSlug = "tokyo" | "chiba" | "saitama";

export const NEIGHBOURS = {
  adachi: { name: "足立区", pref: "tokyo" },
  edogawa: { name: "江戸川区", pref: "tokyo" },
  sumida: { name: "墨田区", pref: "tokyo" },
  matsudo: { name: "松戸市", pref: "chiba" },
  ichikawa: { name: "市川市", pref: "chiba" },
  misato: { name: "三郷市", pref: "saitama" },
  yashio: { name: "八潮市", pref: "saitama" },
} as const satisfies Record<NeighbourSlug, { name: string; pref: PrefectureSlug }>;

export const NEIGHBOUR_SLUGS = Object.keys(NEIGHBOURS) as NeighbourSlug[];
export const PREFECTURE_NAMES = { tokyo: "東京都", chiba: "千葉県", saitama: "埼玉県" } as const satisfies Record<PrefectureSlug, string>;
export const PREFECTURE_SLUGS = Object.keys(PREFECTURE_NAMES) as PrefectureSlug[];

export const neighbourPath = (slug: NeighbourSlug) => `/area/${NEIGHBOURS[slug].pref}/${slug}`;
export const prefecturePath = (slug: PrefectureSlug) => `/area/${slug}`;

/** 古い畳の捨て方：畳1枚・持ち込み・襖と障子・気をつけること */
const DISPOSAL: Record<"katsushika" | NeighbourSlug, [string, string, string, string]> = {
  katsushika: ["1,300円", "700円", "1枚 300円（持ち込みは無料）", "持ち込みは、1世帯で年度に30点まで"],
  adachi: ["1,200円", "無料（予約制）", "1枚 400円", "持ち込みは、1世帯で年度に20個まで"],
  edogawa: ["2,300円", "1,300円", "1枚 400円（持ち込みは200円）", "リフォームで業者が外した畳は、出せない"],
  sumida: ["1,300円", "区のページに案内が無い", "1枚 400円", "先に、インターネットか電話で申し込む"],
  matsudo: ["市では扱わない", "市では扱わない", "3枚まで 1,000円", "50cm未満に切れば、可燃ごみに出せる"],
  ichikawa: ["1,050円（1回に3枚まで）", "10kgごとに220円（予約制・6枚まで）", "2枚まで 520円", "次の申し込みまで、7日以上あける"],
  misato: ["市では集めない", "市では集めない", "襖は3枚まで 500円と、1回 1,000円", "工事の業者か、専門の処理業者に頼む"],
  yashio: ["1回 800円と、10kgごとに250円", "受け付けない（収集だけ）", "畳と同じ、重さで決まる", "1日に5点まで。立ち会いが要る"],
};

/** 市や区ごとの、畳の捨て方をくらべた表（/area・都県のページ） */
export function disposalTable(slugs: readonly ("katsushika" | NeighbourSlug)[]): GuideTable {
  return {
    head: ["市・区", "1畳の畳を集めてもらう", "自分で持ち込む", "襖・障子", "気をつけること"],
    rows: slugs.map((slug) => [slug === "katsushika" ? "[葛飾区](/area/katsushika)" : `[${NEIGHBOURS[slug].name}](${neighbourPath(slug)})`, ...DISPOSAL[slug]]),
  };
}

const WARD: GuideLink = { label: "葛飾区の畳屋・伺う町と料金", href: "/area/katsushika" };
const AREA: GuideLink = { label: "対応エリアと、畳の捨て方のくらべ方", href: "/area" };
const PUBLIC: GuideLink = { label: "都営・UR・公社の畳と襖の張替え", href: "/area/katsushika/public-housing" };
const MANSHON: GuideLink = { label: "マンションの和室の畳替え", href: "/column/katsushika-manshon-tatami" };
const FLOOD: GuideLink = { label: "畳が水につかった", href: "/problems/tatami-flood-damage" };
const OMOTEGAE: GuideLink = { label: "畳の表替え", href: "/services/tatami-omotegae" };
const SHINCHOU: GuideLink = { label: "畳の新調", href: "/services/tatami-shinchou" };
const FUSUMA_PAGE: GuideLink = { label: "襖の張替え", href: "/fusuma" };
const SHOJI_PAGE: GuideLink = { label: "障子の張替え", href: "/shoji" };
const HERINASHI: GuideLink = { label: "縁なし畳", href: "/services/herinashi-tatami" };
const near = (slug: NeighbourSlug): GuideLink => ({ label: `${NEIGHBOURS[slug].name}の畳・襖・障子の張替え`, href: neighbourPath(slug) });

const PRICES: Guide["prices"] = [
  { row: URA, when: "新しくしてから2〜3年の畳" },
  { row: CHINA, when: "貸す部屋、費用を抑えたい部屋" },
  { row: IGUSA, when: "住まいの標準" },
  { row: NEW, when: "踏むと沈む畳を、芯から作り替える" },
  { row: FUSUMA, when: "押入れ、部屋の仕切り" },
  { row: SHOJI, when: "窓の内側の障子" },
];

const PRICE_NOTE = "1枚の金額は、葛飾区と同じです。遠い所では、出張の費用がかかることがあるので、要るかどうかを先にお返事します。";

const withPickup = (note: string): string[] => ["工事と一緒に引き取る", "見積書に分けて書く", note];

type CityBody = Pick<Guide, "metaTitle" | "description" | "answer" | "sections" | "faqs" | "image"> & {
  relatedServices?: GuideLink[];
  relatedPages?: GuideLink[];
  prices?: Guide["prices"];
};

function city(slug: NeighbourSlug, { relatedServices, relatedPages = [], prices = PRICES, ...body }: CityBody): Guide {
  const { name, pref } = NEIGHBOURS[slug];
  return {
    ...body,
    slug,
    title: `${name}の畳・襖・障子の張替え`,
    place: `${PREFECTURE_NAMES[pref]}${name}`,
    pricesFirst: true,
    prices,
    priceNote: PRICE_NOTE,
    contactTopic: "omotegae",
    relatedServices: relatedServices ?? [OMOTEGAE, SHINCHOU, FUSUMA_PAGE, SHOJI_PAGE, HERINASHI],
    relatedPages: [...relatedPages, WARD, AREA],
    sources: [...CITY_SOURCES[slug]],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  };
}

export const NEIGHBOUR_GUIDES: Record<NeighbourSlug, Guide> = {
  adachi: city("adachi", {
    metaTitle: `足立区の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、古い畳の捨て方`,
    description: `足立区の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。となりの葛飾区から伺います。足立区で古い畳を捨てる手数料（1畳1,200円・持ち込みは無料）と申し込み先、都営住宅の部屋で先に確かめることをまとめました。`,
    answer: [
      `足立区の畳替えを、となりの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "足立区では、古い畳を自分で持ち込むと無料です（予約制）。芯から作り替えるときは、運べる車があるかどうかで、かかる費用が変わります。",
    ],
    sections: [
      {
        heading: "足立区の、古い畳の捨て方",
        table: {
          head: ["捨て方", "手数料", "気をつけること"],
          rows: [
            ["集めてもらう", "1畳 1,200円（6畳で7,200円）", "半畳は800円、軽い畳とウレタンの畳は400円。外まで自分で出す"],
            ["自分で持ち込む", "無料", "予約制。1世帯で、年度のうちに20個まで。本人確認の書類を持って行く"],
            withPickup("新調のときに、入れ替えの日に運び出す。表替えでは、捨てる畳は出ない"),
          ],
        },
        after: [
          "申し込みは、粗大ごみ受付センター（03-6747-5100、月〜土曜の8〜19時）です。持ち込む場所は、鹿浜3-28-7（毎日9〜16時）と、北加平町8-26（土日・祝日の9〜16時）の2か所です。",
          "襖・障子・網戸は、集めてもらうと1枚400円です。",
        ],
      },
      {
        heading: "足立区の住まいで、先に確かめること",
        body: ["足立区の都営住宅は140か所、合わせて27,786戸です（令和8年3月末）。六ツ木町、大谷田一丁目、足立中川四丁目のように、亀有駅を使う団地もあります。"],
        table: {
          head: ["住まい", "先に確かめること"],
          rows: [
            ["都営住宅", "表替え・襖紙・障子紙は、住んでいる人が業者を選んで替える。床板が沈むときは、先に窓口へ（[負担の分かれ方](/area/katsushika/public-housing)）"],
            ["分譲マンション", "工事の届け出と、作業できる時間。畳が薄い（2〜3cm）ことがある（[マンションの和室](/column/katsushika-manshon-tatami)）"],
            ["一戸建て", "踏んで沈むか。部屋ごとに、裏返し・表替え・新調を分けると、費用を抑えられる"],
          ],
        },
      },
      {
        heading: "頼んでから、敷き戻すまで",
        steps: [
          "町の名前、畳の枚数、部屋の写真を送ってください。概算と、伺える日をお返事します。",
          "伺って、畳を1枚上げて芯を見ます。見本を見て、畳表と縁を選びます。見積もりは無料です。",
          "工事の日に畳を引き取り、翌日〜2日ほどで敷き戻します（新調は、測ってから数日）。",
        ],
      },
    ],
    faqs: [
      { q: "足立区なら、どの町でも来てもらえますか？", a: "ご相談ください。亀有や綾瀬に近い東和・中川・大谷田・六木のほか、北千住や竹ノ塚の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "表替えでも、古い畳を捨てる費用がかかりますか？", a: "かかりません。表替えは、芯をそのまま使います。はがした畳表は、持ち帰ります。" },
      { q: "介護保険で、畳を板の床に替えたいです。", a: "しくみは葛飾区と同じで、工事の前に申請が要ります。申請する先は、住んでいる足立区です。まず、担当のケアマネジャーか、足立区の介護保険の窓口に相談してください。" },
    ],
    image: { src: `${F}/fusuma-craftsman-02.jpg`, alt: "作業台で、襖に紙を張る" },
    relatedPages: [PUBLIC, { label: "亀有の畳・襖・障子の張替え", href: "/area/katsushika/kameari" }, near("yashio")],
  }),

  edogawa: city("edogawa", {
    metaTitle: `江戸川区の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、畳の処分`,
    description: `江戸川区の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。となりの葛飾区から伺います。江戸川区の粗大ごみは畳1畳2,300円で、業者が外した畳は出せません。見積書で処分の費用を確かめるところまで、まとめました。`,
    answer: [
      `江戸川区の畳替えを、となりの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "江戸川区では、リフォームで業者が外した畳を、区の粗大ごみに出せません。芯から替えるときは、処分の費用が見積書に入っているかを確かめてください。",
    ],
    sections: [
      {
        heading: "江戸川区の、古い畳の捨て方",
        table: {
          head: ["捨て方", "手数料", "気をつけること"],
          rows: [
            ["集めてもらう", "1畳 2,300円（6畳で13,800円）", "半畳は1,300円。自分で外した、家庭の畳だけ"],
            ["自分で持ち込む", "1畳 1,300円（6畳で7,800円）", "先に電話で申し込む（03-6744-5700）。1回に10個、年度のうちに3回まで。9時〜15時30分"],
            withPickup("区の粗大ごみに出せない畳なので、工事をする側が運び出して処分する"),
          ],
        },
        after: ["2026年10月1日の手数料です。襖・障子・網戸は、1枚10kgまでなら400円、持ち込むと200円です。"],
      },
      {
        heading: "捨てる畳を、出さずに済ませるには",
        body: [
          "踏んで沈まない畳なら、表替えで足ります。芯をそのまま使うので、捨てる畳は出ません。",
          `6畳でくらべると、表替え（国産のい草）が${sixMatPrice(IGUSA)}、新調が${sixMatPrice(NEW)}と、古い畳の処分です。伺ったときに畳を1枚上げて、芯がまだ使えるかを見ます。`,
        ],
        after: ["沈む畳の見分け方は、[畳が沈む・ふかふかする](/problems/tatami-sunken)で説明しています。"],
      },
      {
        heading: "江戸川区の住まいで、先に確かめること",
        body: ["江戸川区の都営住宅は68か所、合わせて12,546戸です（令和8年3月末）。江戸川中央一丁目・二丁目のように、新小岩駅を使う団地もあります。"],
        list: [
          "都営住宅：表替え・襖紙・障子紙は、住んでいる人が業者を選んで替える（[負担の分かれ方](/area/katsushika/public-housing)）",
          "貸している部屋：畳・襖・壁紙をまとめるか、畳だけか（[賃貸の原状回復](/restoration/rental)）",
          "店の座敷：店の畳は、家庭のごみではないので、区の粗大ごみに出せない（[店舗・飲食店の畳](/business/store)）",
        ],
      },
    ],
    faqs: [
      { q: "江戸川区なら、どの町でも来てもらえますか？", a: "ご相談ください。新小岩に近い中央・松島や、小岩の側のほか、葛西や篠崎の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "自分で畳を外しておけば、粗大ごみに出せますか？", a: "家庭で使っていた畳を、自分で出すなら、区の粗大ごみで受け付けています。迷うときは、申し込みのときに、畳替えで出る畳であることを伝えて確かめてください。" },
      { q: "襖1枚だけでも頼めますか？", a: `はい。1枚${unitPrice(FUSUMA)}が目安です。畳や障子も気になっていれば、同じ日に見るほうが、伺う回数が減ります。` },
    ],
    image: { src: `${S}/shoji-adjustment-02.jpg`, alt: "障子に紙を張る" },
    relatedPages: [PUBLIC, { label: "新小岩の畳・襖・障子の張替え", href: "/area/katsushika/shinkoiwa" }, near("sumida")],
  }),

  sumida: city("sumida", {
    metaTitle: `墨田区の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、古い畳の捨て方`,
    description: `墨田区の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。荒川をはさんで向かいの葛飾区から伺います。墨田区で古い畳を捨てる手数料（1畳1,300円）と申し込み先、都営住宅の部屋、店の座敷の畳をまとめました。`,
    answer: [
      `墨田区の畳替えを、荒川をはさんで向かいの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "墨田区で古い畳を捨てる手数料は、1畳1,300円です。表替えなら、捨てる畳は出ません。",
    ],
    prices: [
      { row: CHINA, when: "団地の部屋、貸す部屋" },
      { row: IGUSA, when: "住まいの標準" },
      { row: RESIN, when: "お店の座敷。水拭きができる" },
      { row: NEW, when: "踏むと沈む畳を、芯から作り替える" },
      { row: FUSUMA, when: "押入れ、部屋の仕切り" },
      { row: SHOJI, when: "窓の内側の障子" },
    ],
    sections: [
      {
        heading: "墨田区の、古い畳の捨て方",
        table: {
          head: ["捨て方", "手数料", "気をつけること"],
          rows: [
            ["集めてもらう", "1畳 1,300円（6畳で7,800円）", "半畳は900円、軽い畳は400円。先に申し込む"],
            ["襖・障子・網戸を集めてもらう", "1枚 400円", "10kgまでのもの"],
            withPickup("新調のときに、入れ替えの日に運び出す"),
          ],
        },
        after: ["申し込みは、インターネットか電話（03-6417-0074、月〜土曜の8〜19時）です。自分で持ち込む方法は、区のページでは案内が見当たりませんでした（2026年12月26日）。"],
      },
      {
        heading: "墨田区の団地の、畳と襖",
        body: ["墨田区の都営住宅は20か所、合わせて6,273戸です（令和8年3月末）。戸数の多い所を並べました。"],
        table: {
          head: ["都営住宅", "場所", "戸数", "建てた年度"],
          rows: [
            ["白鬚東アパート", "堤通2丁目", "1,607戸", "1975〜1979年度"],
            ["文花一丁目アパート", "文花1丁目", "1,440戸", "1965〜1983年度、2009〜2015年度"],
            ["横川五丁目第２アパート", "横川5丁目", "503戸", "1990〜1994年度"],
            ["八広五丁目アパート", "八広5丁目", "248戸", "1976年度"],
          ],
        },
        after: ["畳の表替え、襖紙、障子紙は、住んでいる人が業者を選んで替えます。床板が沈むときは、先に窓口へ連絡してください（[負担の分かれ方と、窓口の電話](/area/katsushika/public-housing)）。"],
      },
      {
        heading: "店と、店の上の住まい",
        list: [
          `店の座敷：水拭きのできる樹脂の畳表（1枚${unitPrice(RESIN)}）。半分ずつ替えれば、席を全部は止めずに済む`,
          "2階・3階の住まい：階段の幅と、曲がり角。写真があれば、運び方を先にお伝えできる",
          "店の畳の処分：家庭のごみではないので、区の粗大ごみに出せない。工事と一緒に引き取る",
        ],
        after: ["席の数ごとの費用は、[店舗・飲食店の畳](/business/store)にまとめています。"],
      },
    ],
    faqs: [
      { q: "墨田区なら、どの町でも来てもらえますか？", a: "ご相談ください。葛飾区の四つ木から橋を渡った墨田・八広・東墨田のほか、錦糸町や両国の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "マンションの和室1部屋だけでも頼めますか？", a: "はい。1部屋、1枚からお見積もりします。マンションでは、工事の届け出が要るかを、管理組合に先に確かめてください。" },
      { q: "畳を引き取っているあいだ、部屋は使えますか？", a: "床板が見えた状態になるので、上に布を敷いて通ることはできますが、寝るのは別の部屋にしてください。翌日〜2日ほどで敷き戻します。" },
    ],
    image: { src: `${T}/tatami-craftsman-01.jpg`, alt: "畳の縁を合わせる作業" },
    relatedPages: [PUBLIC, { label: "四つ木の畳・襖・障子の張替え", href: "/area/katsushika/yotsugi" }, near("edogawa")],
  }),

  matsudo: city("matsudo", {
    metaTitle: `松戸市の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、畳の処分の方法`,
    description: `松戸市の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。松戸市は畳を粗大ごみで集めないため、古い畳は、畳店の引き取りか、50cm未満に切って可燃ごみに出します。江戸川をはさんだ葛飾区から伺います。`,
    answer: [
      `松戸市の畳替えを、江戸川をはさんで向かいの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "松戸市は、畳を粗大ごみとして集めていません。芯から替えるときは、工事と一緒に引き取れるかを、見積もりのときに確かめてください。",
    ],
    sections: [
      {
        heading: "松戸市で、古い畳を捨てる方法",
        table: {
          head: ["捨て方", "費用", "気をつけること"],
          rows: [
            withPickup("新調のときに、入れ替えの日に運び出す"),
            ["50cm未満に切って、可燃ごみに出す", "粗大ごみの手数料は、かからない", "のこぎりが要る。わらのほこりが多く出るので、外で、マスクと手袋をして切る"],
            ["専門の業者に頼む", "業者による", "家庭のごみを集めて運べる、市の許可を持つ業者かを確かめる"],
          ],
        },
        after: ["「市では取り扱いません。販売店・専門業者に相談してください」と、松戸市の分別早見表に書かれています。襖と障子は粗大ごみで、3枚までを1点として、1,000円です（受付センター 047-391-0007、日曜・祝日は休み）。"],
      },
      {
        heading: "自分で切るときの、手間の見当",
        body: ["6畳の畳を50cm未満に切ると、1枚が8つほどになり、6枚で50近い数になります。わらの芯の畳は1枚30kgほどあり、糸をほどくと、わらが広がります。1〜2枚なら自分で、部屋の全部なら、引き取りを頼むほうが現実的です。"],
        after: ["表替えなら、芯をそのまま使うので、捨てる畳は出ません。踏んで沈まないなら、まず表替えの見積もりを取ってください。"],
      },
      {
        heading: "松戸市の住まいで、先に確かめること",
        list: [
          "分譲マンション：工事の届け出と、畳の厚み（[マンションの和室](/column/katsushika-manshon-tatami)）",
          "UR・公社・公営の賃貸：畳と襖の費用を、誰が払うか。住まいのしおりか、窓口で確かめる",
          "一戸建て：1階の北側の部屋は、畳を上げて床板の色を見る（[畳のカビ](/problems/tatami-mold)）",
        ],
      },
    ],
    faqs: [
      { q: "松戸市なら、どの町でも来てもらえますか？", a: "ご相談ください。葛飾区の金町から江戸川を渡った松戸駅の側のほか、新松戸や常盤平の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "古い畳だけ、引き取ってもらえますか？", a: "引き取りは、畳替えと一緒のときにお受けしています。捨てるだけのときは、切って可燃ごみに出すか、市の許可を持つ業者に頼んでください。" },
      { q: "襖と障子だけでも頼めますか？", a: `はい。襖は1枚${unitPrice(FUSUMA)}、障子は1枚${unitPrice(SHOJI)}が目安です。1枚からお見積もりします。` },
    ],
    image: { src: `${F}/fusuma-installation-02.jpg`, alt: "作業台で、襖に紙を張る" },
    relatedPages: [{ label: "金町の畳・襖・障子の張替え", href: "/area/katsushika/kanamachi" }, near("ichikawa"), near("misato")],
  }),

  ichikawa: city("ichikawa", {
    metaTitle: `市川市の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、古い畳の捨て方`,
    description: `市川市の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。市川市の大型ごみは、畳1枚1,050円で1回に3枚まで。6畳の畳を捨てる順番と、クリーンセンターに持ち込む方法、葛飾区から伺うときの進め方をまとめました。`,
    answer: [
      `市川市の畳替えを、葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "市川市の大型ごみは、畳は1回に3枚までです。6畳の畳を全部捨てるなら、2回に分けて申し込むか、クリーンセンターに持ち込みます。",
    ],
    sections: [
      {
        heading: "市川市の、古い畳の捨て方",
        table: {
          head: ["捨て方", "手数料", "気をつけること"],
          rows: [
            ["集めてもらう", "1枚 1,050円（6畳で6,300円）", "1回に3枚まで。次の申し込みまで、7日以上あける。1世帯で1回5点まで"],
            ["クリーンセンターに持ち込む", "10kgごとに220円", "予約制。畳は6枚まで。3分の1以下に切ってあれば、枚数の決まりは無い。月〜土曜の13〜16時"],
            withPickup("新調のときに、入れ替えの日に運び出す"),
          ],
        },
        after: [
          "申し込みは、電話（047-712-6300、月〜金曜の9〜17時、土曜の9〜12時）、インターネット、LINEで受け付けています。",
          "わらの芯の畳は、1枚30kgほどあります。6枚で180kgとすると、持ち込みの手数料は3,960円です。襖と障子は、2枚までで520円です。",
        ],
      },
      {
        heading: "6畳の畳を入れ替えるときの、順番",
        steps: [
          "伺って、部屋を測ります。芯がまだ使えるなら、表替えにします（捨てる畳は出ません）。",
          "新調のときは、古い畳を自分で捨てるか、工事と一緒に引き取るかを決めます。市の収集に出すなら、入れ替えの日のあとに2回、申し込みます。",
          "新しい畳を作るあいだ（数日）は、古い畳をそのまま使えます。",
          "入れ替えの日に、古い畳を上げ、床板に掃除機をかけて、新しい畳を敷きます。",
        ],
      },
      {
        heading: "市川市の住まいで、先に確かめること",
        list: [
          "分譲マンション：工事の届け出と、作業できる時間。畳が薄いことがある（[マンションの和室](/column/katsushika-manshon-tatami)）",
          "貸している部屋：空く日と、入居の日。畳と襖だけなら、短い日数で直せる（[賃貸の原状回復](/restoration/rental)）",
          "昔からの一戸建て：部屋ごとに畳の大きさが違うので、1枚ずつ印を付けて戻す",
        ],
      },
    ],
    faqs: [
      { q: "市川市なら、どの町でも来てもらえますか？", a: "ご相談ください。松戸市に近い国府台や国分の側のほか、行徳や南行徳の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "見積もりだけでも、来てもらえますか？", a: "はい。見積もりは無料です。先に写真と枚数を送っていただくと、概算と伺える日を一緒にお返事できます。" },
      { q: "畳を切って持ち込むと、何枚でも受け付けてもらえますか？", a: "市川市は、3分の1以下に切った畳には、枚数の決まりを設けていません。持ち込みは予約制なので、予約のときに枚数を伝えてください。" },
    ],
    image: { src: `${S}/shoji-installation-03.jpg`, alt: "窓のそばで、障子を入れる作業" },
    relatedPages: [near("matsudo"), near("edogawa")],
  }),

  misato: city("misato", {
    metaTitle: `三郷市の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、畳の処分の方法`,
    description: `三郷市の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。三郷市は畳を集めないため、古い畳は工事の業者か、専門の処理業者に頼みます。水元の北どなり、葛飾区から伺います。襖と網戸の出し方もまとめました。`,
    answer: [
      `三郷市の畳替えを、大場川をはさんで向かいの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "三郷市では、畳は「収集不可」です。自分で外す前に、古い畳を誰が引き取るかを決めておいてください。",
    ],
    sections: [
      {
        heading: "三郷市で、古い畳を捨てる方法",
        table: {
          head: ["捨て方", "費用", "気をつけること"],
          rows: [
            withPickup("新調のときに、入れ替えの日に運び出す"),
            ["専門の処理業者に頼む", "業者による", "家庭のごみを集めて運べる、市の許可を持つ業者かを確かめる"],
            ["市の収集に出す", "できない", "三郷市の分別の冊子で、畳は「収集不可」。施工業者か専門の処理業者へ、と案内されている"],
          ],
        },
        after: ["襖と網戸は、3枚までを1組として、粗大ごみに出せます（リフォームで出た建築の廃材は除く）。家まで集めに来てもらうと、1回1,000円と、1点500円です（0120-80-5383）。"],
      },
      {
        heading: "捨てる畳を、出さずに済ませるには",
        body: [
          "踏んで沈まない畳は、表替えで足ります。芯をそのまま使うので、捨てる畳は出ません。",
          "踏むと沈む、畳の裏が黒い、という部屋だけを新調にして、ほかの部屋を表替えにすると、引き取る畳も、費用も減ります。",
        ],
        table: {
          head: ["畳のようす", "工事", "6畳の費用"],
          rows: [
            ["色が変わっただけ。2〜3年目", "裏返し", sixMatPrice(URA)],
            ["い草のくずが付く。沈まない", "表替え（国産のい草）", sixMatPrice(IGUSA)],
            ["踏むと沈む。裏が黒い", "新調", `${sixMatPrice(NEW)}と、古い畳の処分`],
          ],
        },
      },
      {
        heading: "三郷市の住まいで、先に確かめること",
        list: [
          "団地（UR・公営）：畳と襖の費用を、誰が払うか。住まいのしおりか、窓口で確かめる",
          "一戸建て：車を家の前に停められるか。何部屋かをまとめると、伺う回数が減る",
          "大雨で水につかった畳：片づける前に写真を撮る。災害のごみの出し方は、市の案内を見る（[水につかった畳](/problems/tatami-flood-damage)）",
        ],
      },
    ],
    faqs: [
      { q: "三郷市なら、どの町でも来てもらえますか？", a: "ご相談ください。葛飾区の水元に近い側のほか、三郷中央や新三郷の側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "もう自分で畳を外してしまいました。", a: "新しい畳を作る前に、部屋を測らせてください。外した畳は、濡れない所に立てて置いてください。工事と一緒なら、引き取りもご相談いただけます。" },
      { q: "畳をやめて、板の床にしたいです。", a: "お受けしています。畳の厚み（5〜6cm）を埋める下地の工事と、古い畳の処分がかかります。[和室リフォーム](/interior/house-renovation)で、畳のまま直すときとの差をくらべています。" },
    ],
    image: { src: `${T}/tatami-room-house-01.jpg`, alt: "板の床の部屋に続く和室" },
    relatedPages: [{ label: "水元の畳・襖・障子の張替え", href: "/area/katsushika/mizumoto" }, near("yashio"), FLOOD],
  }),

  yashio: city("yashio", {
    metaTitle: `八潮市の畳張替え・襖・障子｜1枚${unitPrice(CHINA)}と、畳の捨て方の計算`,
    description: `八潮市の畳の表替えは、1枚${unitPrice(CHINA)}（税込の目安）。八潮市では、畳の手数料は重さで決まり、市の収集だけで受け付けます。6畳の畳を捨てるときの計算と申し込み先、葛飾区から伺うときの進め方をまとめました。`,
    answer: [
      `八潮市の畳替えを、となりの葛飾区からお受けしています。畳の表替えは1枚${unitPrice(CHINA)}、国産のい草なら${unitPrice(IGUSA)}です（税込の目安）。`,
      "八潮市で古い畳を捨てる手数料は、枚数ではなく重さで決まります。自分で施設に持ち込むことはできず、市の収集だけで受け付けています。",
    ],
    sections: [
      {
        heading: "八潮市の、古い畳の捨て方と計算",
        table: {
          head: ["捨て方", "手数料", "気をつけること"],
          rows: [
            ["集めてもらう", "1回 800円と、10kgごとに250円", "1日に5点まで。5点より多いときは、2日に分ける。立ち会って、その場で重さを量り、現金で払う"],
            ["自分で持ち込む", "受け付けない", "業者の持ち込みを防ぐため、畳は収集だけ、と市が案内している"],
            withPickup("専門の業者が外した畳は、市では集めない。工事をする側が運び出す"),
          ],
        },
        after: [
          "わらの芯の畳（1枚30kgほど）を5枚出すと、150kgです。800円に、10kgごとの250円を15回分足して、4,550円になります。建材の芯の畳は軽いので、もっと安くなります。",
          "申し込みは、八潮市リサイクルプラザ（048-997-6696、平日の8時30分〜17時15分）です。家の外（マンションでは1階）まで、自分で出しておきます。",
        ],
      },
      {
        heading: "八潮市の住まいで、先に確かめること",
        table: {
          head: ["住まい", "先に確かめること"],
          rows: [
            ["分譲マンション", "工事の届け出、作業できる時間、畳の厚み（[マンションの和室](/column/katsushika-manshon-tatami)）"],
            ["一戸建て", "1階の部屋で、踏むと沈む所が無いか。何部屋かを、表替えと裏返しに分けられるか"],
            ["貸している部屋", "空く日と、入居の日。畳・襖・壁紙をまとめるか（[賃貸の原状回復](/restoration/rental)）"],
            ["店・事務所・寺院", "家庭のごみではないので、市では集めない。処分の費用を見積書に入れる"],
          ],
        },
      },
      {
        heading: "部屋の広さごとの費用",
        table: {
          head: ["部屋", "裏返し", "表替え（中国産のい草）", "表替え（国産のい草）"],
          rows: ([["4畳半", 4.5], ["6畳", 6], ["8畳", 8]] as const).map(([room, n]) => [room, countPrice(URA, n), countPrice(CHINA, n), countPrice(IGUSA, n)]),
        },
        after: ["1枚の金額に、枚数を掛けた目安です。裏返しができるのは、新しくしてから2〜3年の畳に、1回だけです。"],
      },
    ],
    faqs: [
      { q: "八潮市なら、どの町でも来てもらえますか？", a: "ご相談ください。葛飾区に近い側のほか、八潮駅のまわりや市の北側も、伺える日と、出張の費用が要るかどうかを、先にお返事します。" },
      { q: "6畳の畳を、1日で全部出せますか？", a: "市の収集は1日に5点までなので、6枚なら2日に分けて予約します。残りを1枚だけ工事と一緒に引き取る、という分け方もご相談ください。" },
      { q: "襖や障子も、同じ日に張り替えられますか？", a: `はい。畳を引き取る日に、襖と障子もお預かりします。襖は1枚${unitPrice(FUSUMA)}、障子は1枚${unitPrice(SHOJI)}が目安です。` },
    ],
    image: { src: `${S}/shoji-installation-02.jpg`, alt: "障子に紙を張る" },
    relatedPages: [near("misato"), near("adachi"), { label: "水元の畳・襖・障子の張替え", href: "/area/katsushika/mizumoto" }],
  }),
};

export const NEIGHBOUR_GUIDE_LIST: Guide[] = NEIGHBOUR_SLUGS.map((slug) => NEIGHBOUR_GUIDES[slug]);

/** 専用のページが無い市区。都県のページと /area に、名前だけを出す */
export const OTHER_CITIES: Record<PrefectureSlug, string[]> = {
  tokyo: [
    "荒川区", "台東区", "江東区", "文京区", "北区", "豊島区", "板橋区", "練馬区", "新宿区", "渋谷区", "中央区", "千代田区", "港区", "品川区", "目黒区", "大田区", "世田谷区", "中野区", "杉並区",
    "八王子市", "立川市", "武蔵野市", "三鷹市", "府中市", "調布市", "町田市", "小金井市", "小平市", "日野市", "東村山市", "国分寺市", "国立市",
  ],
  chiba: ["流山市", "柏市", "鎌ケ谷市", "船橋市", "浦安市", "習志野市", "八千代市", "千葉市", "野田市", "我孫子市", "白井市", "印西市", "佐倉市", "市原市", "成田市"],
  saitama: ["草加市", "吉川市", "越谷市", "川口市", "蕨市", "戸田市", "春日部市", "さいたま市", "上尾市", "朝霞市", "新座市", "川越市", "所沢市", "久喜市", "熊谷市"],
};

const asText = (cities: string[]) => cities.join("・");

const PREF_FAQS = {
  fee: { q: "葛飾区から遠い所でも、料金は同じですか？", a: "1枚の金額は同じです。遠い所では、出張の費用がかかることがあります。所在地をお知らせいただければ、伺えるかどうかと、費用の有無を先にお返事します。" },
  many: { q: "何部屋か、何物件かを、まとめて頼めますか？", a: "はい。住所、部屋の数、空く日を並べて送ってください。伺う回数が減るように、順番を組みます。くわしくは[管理会社の方へ](/business/property-management)をご覧ください。" },
};

function prefecture(slug: PrefectureSlug, body: Pick<Guide, "title" | "metaTitle" | "description" | "answer" | "sections" | "faqs" | "image" | "sources"> & { relatedPages: GuideLink[] }): Guide {
  return {
    ...body,
    slug,
    place: PREFECTURE_NAMES[slug],
    pricesFirst: true,
    prices: PRICES,
    priceNote: PRICE_NOTE,
    contactTopic: "omotegae",
    relatedServices: [OMOTEGAE, SHINCHOU, FUSUMA_PAGE, SHOJI_PAGE, HERINASHI],
    publishedAt: FIRST,
    updatedAt: CHECKED,
  };
}

const TOKYO_SLUGS = ["katsushika", "adachi", "edogawa", "sumida"] as const;

export const PREFECTURE_GUIDES: Record<PrefectureSlug, Guide> = {
  tokyo: prefecture("tokyo", {
    title: "東京都の畳の張替え（葛飾区と、となりの3区）",
    metaTitle: `東京都の畳張替え｜葛飾・足立・江戸川・墨田は1枚${unitPrice(CHINA)}`,
    description: `東京都の畳の張替えは、葛飾区を中心に、足立区・江戸川区・墨田区でお受けしています。表替えは1枚${unitPrice(CHINA)}（税込の目安）。4つの区で違う、古い畳の捨て方と手数料、都営住宅の戸数をくらべました。`,
    answer: [
      `葛飾区の全部の町と、となりの足立区・江戸川区・墨田区に伺います。畳の表替えは1枚${unitPrice(CHINA)}、6畳で${sixMatPrice(CHINA)}です（税込の目安）。`,
      "そのほかの区と市は、枚数と日をうかがってから、伺えるかどうかをお返事します。",
    ],
    sections: [
      {
        heading: "4つの区の、古い畳の捨て方と手数料",
        table: disposalTable(TOKYO_SLUGS),
        after: ["どの区も、先に申し込みが要ります。表替えと裏返しでは、捨てる畳は出ません。芯から作り替えるときは、工事と一緒に引き取ることもできます。"],
      },
      {
        heading: "4つの区の、都営住宅",
        table: {
          head: ["区", "都営住宅", "戸数の多い団地"],
          rows: [
            ["葛飾区", "125か所・12,064戸", "高砂四丁目（1,011戸）、新宿六丁目（876戸）、西新小岩一丁目（865戸）"],
            ["足立区", "140か所・27,786戸", "江北四丁目（1,142戸）、六ツ木町（775戸）、舎人町（765戸）"],
            ["江戸川区", "68か所・12,546戸", "平井一丁目（969戸）、東篠崎一丁目第２（895戸）、清新町二丁目（790戸）"],
            ["墨田区", "20か所・6,273戸", "白鬚東（1,607戸）、文花一丁目（1,440戸）、横川五丁目第２（503戸）"],
          ],
        },
        after: ["令和8年3月末の戸数です。畳の表替え、襖紙、障子紙は、住んでいる人が業者を選んで替えます。都の負担で直す所と、窓口の電話は、[都営・UR・公社の畳と襖](/area/katsushika/public-housing)にまとめています。"],
      },
      {
        heading: "そのほかの区と市",
        body: [
          `${asText(OTHER_CITIES.tokyo)}の方は、町の名前、畳の枚数、いつまでに要るかを、フォームからお知らせください。伺えるかどうかと、出張の費用が要るかどうかを、先にお返事します。`,
          "遠い所の1〜2枚の張替えは、お近くの畳屋のほうが、早くて安いことがあります。そのときは、選び方だけでもお答えします（[畳屋の選び方](/column/tatami-company-selection-guide)）。",
        ],
      },
    ],
    faqs: [
      PREF_FAQS.fee,
      { q: "都営住宅の畳は、都が替えてくれますか？", a: "住んでいるあいだの表替え・裏返し・取替えは、住んでいる人の負担です。畳の下の床板や根太が腐っているときは、東京都が直します。" },
      PREF_FAQS.many,
    ],
    image: { src: `${T}/tatami-room-large-01.jpg`, alt: "縁のある畳を敷いた広間" },
    sources: [...CITY_SOURCES.adachi, ...CITY_SOURCES.edogawa, ...CITY_SOURCES.sumida, toei("葛飾区", "katsushika"), SOURCES.toei],
    relatedPages: [WARD, near("adachi"), near("edogawa"), near("sumida"), PUBLIC, MANSHON],
  }),
  chiba: prefecture("chiba", {
    title: "千葉県の畳の張替え（松戸市・市川市）",
    metaTitle: `千葉県の畳張替え｜松戸市・市川市は1枚${unitPrice(CHINA)}。畳の処分も`,
    description: `千葉県の畳の張替えは、江戸川をはさんで葛飾区の向かいの松戸市と、市川市を中心にお受けしています。表替えは1枚${unitPrice(CHINA)}（税込の目安）。市が畳を集めるかどうかの違いと、襖・障子の手数料をくらべました。`,
    answer: [
      `葛飾区から江戸川を渡った松戸市と、その南の市川市に伺います。畳の表替えは1枚${unitPrice(CHINA)}、6畳で${sixMatPrice(CHINA)}です（税込の目安）。`,
      "松戸市は畳を粗大ごみで集めず、市川市は1回に3枚まで集めます。古い畳をどうするかを決めてから頼むと、あとで困りません。",
    ],
    sections: [
      {
        heading: "松戸市・市川市と、葛飾区の捨て方のちがい",
        table: disposalTable(["matsudo", "ichikawa", "katsushika"]),
        after: ["表替えと裏返しでは、捨てる畳は出ません。芯から作り替えるときは、工事と一緒に引き取ることもできます。費用は、見積書に分けて書きます。"],
      },
      {
        heading: "江戸川を渡って伺うときの、進め方",
        steps: [
          "町の名前、畳の枚数、部屋の写真を送ってください。概算と、伺える日をお返事します。",
          "伺って、畳を1枚上げて芯を見ます。畳表と縁は、見本を見て選びます。見積もりは無料です。",
          "工事の日に畳を引き取り、翌日〜2日ほどで敷き戻します。襖と障子も、同じ日にお預かりします。",
        ],
        after: ["伺う回数を減らすために、替えたい部屋と、破れた襖・障子の枚数を、先に数えておいてください。"],
      },
      {
        heading: "そのほかの市",
        body: [
          `${asText(OTHER_CITIES.chiba)}の方は、枚数と日を、フォームからお知らせください。伺えるかどうかと、出張の費用が要るかどうかを、先にお返事します。畳の捨て方は市ごとに違うので、市の「粗大ごみ」のページで、畳の欄を確かめてください。`,
        ],
      },
    ],
    faqs: [
      PREF_FAQS.fee,
      { q: "自分で畳を切って、可燃ごみに出してもいいですか？", a: "市によって違います。松戸市は、50cm未満に切れば可燃ごみに出せると案内しています。葛飾区では、のこぎりで切っても、手数料は切る前の大きさで計算します。お住まいの市の分別の表で確かめてください。" },
      PREF_FAQS.many,
    ],
    image: { src: `${T}/tatami-room-minimal-01.jpg`, alt: "縁の無い畳を敷き、障子を開けた和室" },
    sources: [...CITY_SOURCES.matsudo, ...CITY_SOURCES.ichikawa, SOURCES.katsushikaBulkyList],
    relatedPages: [near("matsudo"), near("ichikawa"), WARD, AREA],
  }),
  saitama: prefecture("saitama", {
    title: "埼玉県の畳の張替え（三郷市・八潮市）",
    metaTitle: `埼玉県の畳張替え｜三郷市・八潮市は1枚${unitPrice(CHINA)}。畳の処分も`,
    description: `埼玉県の畳の張替えは、葛飾区の北どなりの三郷市・八潮市を中心にお受けしています。表替えは1枚${unitPrice(CHINA)}（税込の目安）。三郷市は畳を集めず、八潮市は重さで手数料が決まります。捨て方の違いをくらべました。`,
    answer: [
      `葛飾区の北どなりの、三郷市と八潮市に伺います。畳の表替えは1枚${unitPrice(CHINA)}、6畳で${sixMatPrice(CHINA)}です（税込の目安）。`,
      "三郷市は畳を集めず、八潮市は重さで手数料を決めています。芯から作り替えるときは、古い畳を誰が運ぶかを、先に決めておきます。",
    ],
    sections: [
      {
        heading: "三郷市・八潮市と、葛飾区の捨て方のちがい",
        table: disposalTable(["misato", "yashio", "katsushika"]),
        after: ["八潮市の手数料は、わらの芯の畳（1枚30kgほど）を5枚出すと、4,550円の計算です。表替えと裏返しでは、捨てる畳は出ません。"],
      },
      {
        heading: "一戸建ての、何部屋かをまとめて替えるとき",
        table: {
          head: ["部屋の組み合わせ", "全部を表替え（国産のい草）", "客間だけを裏返しにすると"],
          rows: [
            ["6畳と、客間の6畳", countPrice(IGUSA, 12), sumPrice([[IGUSA, 6], [URA, 6]])],
            ["8畳と、客間の6畳", countPrice(IGUSA, 14), sumPrice([[IGUSA, 8], [URA, 6]])],
          ],
        },
        after: ["裏返しができるのは、新しくしてから2〜3年の畳に、1回だけです。ほとんど使っていない客間でも、何年もたった畳は、裏まで乾いて割れやすくなっていることがあります。"],
      },
      {
        heading: "そのほかの市",
        body: [
          `${asText(OTHER_CITIES.saitama)}の方は、枚数と日を、フォームからお知らせください。伺えるかどうかと、出張の費用が要るかどうかを、先にお返事します。畳の捨て方は市ごとに違うので、市の「粗大ごみ」のページで、畳の欄を確かめてください。`,
        ],
      },
    ],
    faqs: [
      PREF_FAQS.fee,
      { q: "市が集めない畳は、どうすればいいですか？", a: "畳替えと一緒なら、当店で引き取れます。捨てるだけのときは、市の許可を持つ、一般廃棄物の処理業者に頼んでください。無料で回収すると言って回る業者には、渡さないでください。" },
      PREF_FAQS.many,
    ],
    image: { src: `${F}/fusuma-installation-03.jpg`, alt: "襖を入れる作業" },
    sources: [...CITY_SOURCES.misato, ...CITY_SOURCES.yashio, SOURCES.katsushikaBulkyList],
    relatedPages: [near("misato"), near("yashio"), WARD, AREA],
  }),
};

export const PREFECTURE_GUIDE_LIST: Guide[] = PREFECTURE_SLUGS.map((slug) => PREFECTURE_GUIDES[slug]);

const NEIGHBOUR_ROWS: Record<NeighbourSlug, [string, string]> = {
  adachi: ["西どなり", "持ち込みは無料。都営住宅140か所の部屋で、先に確かめること"],
  edogawa: ["南どなり", "業者が外した畳は、区の粗大ごみに出せない"],
  sumida: ["荒川をはさんで、南西", "団地の部屋と、店の座敷の畳"],
  matsudo: ["江戸川をはさんで、東", "市では畳を集めない。50cm未満に切って出す方法"],
  ichikawa: ["松戸市の南", "1回に3枚まで。6畳の畳を捨てる順番"],
  misato: ["大場川をはさんで、北", "市では畳を集めない。捨てる畳を出さずに済ませる方法"],
  yashio: ["大場川をはさんで、北西", "重さで決まる手数料の計算"],
};

/** 対応エリアのページ（/area） */
export const AREA_GUIDE: Guide = {
  slug: "area",
  title: "対応エリア 葛飾区と、近くの市区",
  metaTitle: "葛飾畳店の対応エリア｜葛飾区と近くの7市区、畳の捨て方の比較",
  description: "葛飾畳店は、葛飾区の全部の町と、足立区・江戸川区・墨田区・松戸市・市川市・三郷市・八潮市に伺います。市や区で違う、古い畳の捨て方と手数料をくらべました。そのほかの地域から頼むときの進め方も。",
  answer: [
    "葛飾区の全部の町と、近くの7つの市区（足立区・江戸川区・墨田区・松戸市・市川市・三郷市・八潮市）に伺います。1枚の金額は、どこでも同じです。",
    "そのほかの東京都・千葉県・埼玉県と、神奈川県・茨城県・栃木県・群馬県のご相談もお受けしています。遠い所は、伺えるかどうかと、出張の費用が要るかどうかを、先にお返事します。",
  ],
  sections: [
    {
      heading: "葛飾区の町から選ぶ",
      table: {
        head: ["町", "伺う所", "最寄り駅"],
        rows: TOWN_SLUGS.map((slug) => [
          `[${TOWNS[slug].name}](/area/katsushika/${slug})`,
          TOWNS[slug].districts.map((x) => `${x.name}${x.chome}`).join("、"),
          TOWNS[slug].stations,
        ]),
      },
      after: ["団地の名前、分譲マンションの数、介護保険の相談先を、町ごとにまとめています。区の全体は、[葛飾区の畳屋・伺う町と料金](/area/katsushika)をご覧ください。"],
    },
    {
      heading: "葛飾区の近くの市区から選ぶ",
      table: {
        head: ["市・区", "葛飾区から見て", "くわしいページで分かること"],
        rows: NEIGHBOUR_SLUGS.map((slug) => [`[${NEIGHBOURS[slug].name}](${neighbourPath(slug)})`, ...NEIGHBOUR_ROWS[slug]]),
      },
    },
    {
      heading: "古い畳の捨て方を、8つの市区でくらべる",
      body: ["畳を芯から作り替えると、古い畳が残ります。市や区が集めるか、いくらかかるかは、住んでいる所で大きく違います。"],
      table: disposalTable(["katsushika", ...NEIGHBOUR_SLUGS]),
      after: [
        "どの市区も、先に申し込みが要ります。表替えと裏返しは、芯をそのまま使うので、捨てる畳は出ません。",
        "葛飾区の申し込み先と、半畳や軽い畳の手数料は、[葛飾区で畳を処分するには](/column/katsushika-tatami-shobun)にまとめています。",
      ],
    },
    {
      heading: "そのほかの地域",
      list: [
        `[東京都](/area/tokyo)：${asText(OTHER_CITIES.tokyo)}`,
        `[千葉県](/area/chiba)：${asText(OTHER_CITIES.chiba)}`,
        `[埼玉県](/area/saitama)：${asText(OTHER_CITIES.saitama)}`,
        "神奈川県・茨城県・栃木県・群馬県：旅館、寺院、管理している物件など、枚数と日をお知らせください",
      ],
    },
    {
      heading: "遠い所から頼むときの、進め方",
      steps: [
        "住所、畳の枚数、部屋の写真、いつまでに要るかを、フォームからお知らせください。",
        "伺えるかどうかと、出張の費用が要るかどうか、写真から分かる概算をお返事します。",
        "伺って測り、芯の傷みを確かめてから、正式な見積書をお出しします。",
        "畳を引き取って張り替え、敷き戻します。枚数が多いときは、部屋を分けて進めます。",
      ],
      after: ["旅館・ホテルは[旅館・ホテルの畳](/business/ryokan)、寺院と神社は[寺院・神社の畳](/business/temple-shrine)、何か所もの部屋をまとめて管理している方は[管理会社の方へ](/business/property-management)に、日程の組み方を書いています。"],
    },
  ],
  faqs: [
    { q: "出張の費用は、いくらですか？", a: "場所と枚数で変わるので、決まった金額はありません。かかるときは、伺う前にお知らせし、見積書にも分けて書きます。" },
    { q: "どの市区でも、古い畳を引き取ってもらえますか？", a: "芯から作り替える工事と一緒なら、引き取れます。費用は、見積書に分けて書きます。畳だけの引き取りは、お受けしていません。" },
    { q: "市や区の手数料は、変わることがありますか？", a: "あります。このページの手数料は、2026年12月26日に、市や区のページで確かめました。出す前に、申し込みの窓口でもう一度確かめてください。" },
    { q: "実家が葛飾区で、自分は遠くに住んでいます。", a: "葛飾区の家なら、鍵の受け渡しと、畳を引き取る日・敷き戻す日を決めれば進められます。部屋の写真と見積書は、メールでお送りします。" },
  ],
  sources: [SOURCES.katsushikaBulkyList, ...CITY_SOURCES.adachi.slice(0, 2), ...CITY_SOURCES.edogawa.slice(0, 2), ...CITY_SOURCES.sumida.slice(0, 2), ...CITY_SOURCES.matsudo, ...CITY_SOURCES.ichikawa, ...CITY_SOURCES.misato, ...CITY_SOURCES.yashio],
  contactTopic: "omotegae",
  image: { src: `${T}/tatami-room-minimal-01.jpg`, alt: "縁の無い畳を敷き、障子を開けた和室" },
  relatedServices: [OMOTEGAE, SHINCHOU, HERINASHI, FUSUMA_PAGE, SHOJI_PAGE, { label: "壁紙・床の工事", href: "/interior" }, { label: "原状回復", href: "/restoration" }],
  relatedPages: [WARD, PUBLIC, { label: "料金の一覧と計算", href: "/price" }, { label: "ご依頼の流れ", href: "/flow" }, { label: "畳屋の選び方", href: "/column/tatami-company-selection-guide" }],
  publishedAt: FIRST,
  updatedAt: CHECKED,
};
