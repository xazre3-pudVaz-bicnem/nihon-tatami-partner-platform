import { unitPrice } from "@/lib/guide";

/**
 * 工事のページへの入口（トップ・工事の一覧・内装工事・原状回復の一覧が使う）。
 * 金額は料金表（data/prices.ts）から出す。ここに書かない
 */
export type Service = {
  id: string;
  name: string;
  href: string;
  /** 一覧の一言。どんなときの工事か */
  summary: string;
  image: string;
  /** 「1枚 4,500円〜」。料金の決まっていない工事には付けない */
  price?: string;
};

const T = "/images/nihon-tatami/tatami";
const I = "/images/nihon-tatami/interior";
const R = "/images/nihon-tatami/restoration";
const S = "/images/nihon-tatami/shoji";
const F = "/images/nihon-tatami/fusuma";

const perSheet = (service: string) => `1枚 ${unitPrice(service)}`;
const perSquare = (service: string) => `1m² ${unitPrice(service)}`;
const perSet = (service: string) => `一式 ${unitPrice(service)}`;

export const TATAMI_SERVICES: Service[] = [
  {
    id: "tatami-omotegae",
    name: "畳の表替え",
    href: "/services/tatami-omotegae",
    summary: "日に焼けた、ささくれた畳に。芯はそのままで、表と縁を新しくする。",
    image: `${T}/tatami-craftsman-01.jpg`,
    price: perSheet("畳 表替え（中国産い草）"),
  },
  {
    id: "tatami-uragaeshi",
    name: "畳の裏返し",
    href: "/services/tatami-uragaeshi",
    summary: "新しくして2〜3年の畳に。表を裏に返して、もう一度使う。",
    image: `${T}/tatami-room-minimal-01.jpg`,
    price: perSheet("畳 裏返し"),
  },
  {
    id: "tatami-shinchou",
    name: "畳の新調",
    href: "/services/tatami-shinchou",
    summary: "踏むと沈む、芯までカビた畳に。芯から作り替える。",
    image: `${T}/tatami-room-traditional-01.jpg`,
    price: perSheet("畳 新調（建材床・国産い草）"),
  },
  {
    id: "herinashi-tatami",
    name: "縁なし畳",
    href: "/services/herinashi-tatami",
    summary: "半畳を並べて、市松に見せる畳。洋風の部屋にも合わせやすい。",
    image: `${T}/tatami-room-herinashi-01.jpg`,
    price: perSheet("縁なし畳（和紙・半畳）"),
  },
  {
    id: "washi-tatami",
    name: "和紙の畳",
    href: "/services/washi-tatami",
    summary: "日に焼けにくく、色が選べる。子どもの部屋や、日の入る部屋に。",
    image: `${T}/tatami-room-modern-01.jpg`,
    price: perSheet("畳 表替え（和紙畳）"),
  },
  {
    id: "resin-tatami",
    name: "樹脂の畳",
    href: "/services/resin-tatami",
    summary: "水拭きができる。店の小上がりや、ペットのいる部屋に。",
    image: `${T}/tatami-room-rental-01.jpg`,
    price: perSheet("畳 表替え（樹脂畳）"),
  },
  {
    id: "ryukyu-tatami",
    name: "琉球畳（七島い草）",
    href: "/services/ryukyu-tatami",
    summary: "太くて丈夫な七島い草を使った、縁の無い畳。",
    image: `${T}/tatami-room-ryokan-lantern-01.jpg`,
    price: perSheet("琉球畳（七島い草）"),
  },
  {
    id: "color-tatami",
    name: "色のある畳",
    href: "/services/color-tatami",
    summary: "灰・墨・藍など。部屋の床や壁に色を合わせる。",
    image: `${T}/tatami-room-minimal-01.jpg`,
  },
  {
    id: "tatami-beri",
    name: "畳の縁（へり）",
    href: "/services/tatami-beri",
    summary: "無地・柄・紋縁。縁の色で、部屋の見え方が変わる。",
    image: `${T}/tatami-room-large-01.jpg`,
  },
];

export const FITTING_SERVICES: Service[] = [
  {
    id: "fusuma",
    name: "襖の張替え",
    href: "/fusuma",
    summary: "穴、黄ばみ、手あか。紙だけを張り替える。",
    image: `${F}/fusuma-installation-01.jpg`,
    price: perSheet("ふすま張替え（量産紙）"),
  },
  {
    id: "shoji",
    name: "障子の張替え",
    href: "/shoji",
    summary: "破れ、日焼け。外して張り、建てつけも見る。",
    image: `${S}/shoji-installation-01.jpg`,
    price: perSheet("障子張替え（普通紙）"),
  },
  {
    id: "strong-paper",
    name: "破れにくい障子紙",
    href: "/shoji/strong-paper",
    summary: "強化紙とプラスチックの違い。猫や小さな子どものいる部屋に。",
    image: `${S}/shoji-installation-02.jpg`,
  },
  {
    id: "fusuma-shoji-amido",
    name: "襖・障子・網戸をまとめて",
    href: "/services/fusuma-shoji-amido",
    summary: "和室の建具と、窓の網戸を、1回の訪問で。",
    image: `${S}/shoji-installation-03.jpg`,
    price: `網戸 ${perSheet("網戸張替え（標準ネット）")}`,
  },
];

export const INTERIOR_SERVICES: Service[] = [
  {
    id: "cross",
    name: "壁紙（クロス）の張替え",
    href: "/interior/cross",
    summary: "汚れ、はがれ、臭いの付いた壁に。1面だけの張替えも。",
    image: `${R}/restoration-wallpaper-01.jpg`,
    price: perSquare("クロス張替え（壁・量産）"),
  },
  {
    id: "floor",
    name: "フローリングの工事",
    href: "/interior/floor",
    summary: "傷んだ床の上に張る、張り替える。畳から板の床にも。",
    image: `${R}/restoration-floor-repair-01.jpg`,
    price: perSquare("フローリング張替え（上貼り）"),
  },
  {
    id: "cushion-floor",
    name: "クッションフロア",
    href: "/interior/cushion-floor",
    summary: "台所・洗面所・トイレの床に。水を拭き取れる、やわらかい床。",
    image: `${R}/restoration-kitchen-check-01.jpg`,
    price: perSquare("クッションフロア張替え"),
  },
  {
    id: "floor-tile",
    name: "フロアタイル",
    href: "/interior/floor-tile",
    summary: "石や木の柄の、固くて擦れに強い床。土足の店にも。",
    image: `${I}/interior-completed-ldk-01.jpg`,
    price: perSquare("フロアタイル張替え"),
  },
  {
    id: "house-renovation",
    name: "和室と部屋の内装をまとめて",
    href: "/interior/house-renovation",
    summary: "畳・襖・壁紙・床を、1つの見積もりで。直す順番から相談。",
    image: `${I}/interior-residential-workers-01.jpg`,
  },
  {
    id: "store-interior",
    name: "お店の内装",
    href: "/interior/store-interior",
    summary: "小上がりや座敷、壁と床。営業の合間に進める。",
    image: `${I}/interior-store-workers-01.jpg`,
  },
];

export const RESTORATION_SERVICES: Service[] = [
  {
    id: "rental",
    name: "賃貸の退去後の原状回復",
    href: "/restoration/rental",
    summary: "畳・襖・壁紙・床を、部屋ごとにまとめて。",
    image: `${R}/restoration-vacant-check-01.jpg`,
    price: perSet("賃貸退去後の原状回復（1R・畳含む）"),
  },
  {
    id: "store",
    name: "店舗の退去時の原状回復",
    href: "/restoration/store",
    summary: "契約書の範囲を確かめてから、壁・床・天井を戻す。",
    image: `${R}/restoration-office-01.jpg`,
  },
];
