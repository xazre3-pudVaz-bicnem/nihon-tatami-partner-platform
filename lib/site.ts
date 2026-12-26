export const SITE_NAME = "葛飾畳店";
export const SITE_NAME_EN = "Katsushika Tatami Store";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.tatami-partners.jp";
export const SITE_DESCRIPTION = "東京都葛飾区の畳屋です。畳の裏返し・表替え・新調、襖・障子・網戸の張替え、壁紙と床、賃貸の原状回復まで。住まい、貸している部屋、旅館、寺院、お店に伺います。";
export const SITE_TEL = "090-2360-0052";
export const SITE_EMAIL = "info@cypress-all.co.jp";
export const SITE_LINE = ""; // LINE公式アカウントURL（未設定）

/**
 * 運営会社。2026-12-18 と 12-26 に運営者から「株式会社サイプレスが運営している…葛飾畳店」。
 * 表記は、会社のコーポレートサイト（https://www.cypress-all.co.jp/company）と同じにそろえる
 */
export const OPERATOR = {
  name: "株式会社サイプレス",
  url: "https://www.cypress-all.co.jp",
  postalCode: "125-0061",
  region: "東京都",
  locality: "葛飾区",
  street: "亀有3-16-14-201",
} as const;
export const OPERATOR_ADDRESS = `〒${OPERATOR.postalCode} ${OPERATOR.region}${OPERATOR.locality}${OPERATOR.street}`;

/** 構造化データ用の所在地（運営会社の所在地） */
export const ADDRESS_SCHEMA = {
  "@type": "PostalAddress",
  postalCode: OPERATOR.postalCode,
  addressRegion: OPERATOR.region,
  addressLocality: OPERATOR.locality,
  streetAddress: OPERATOR.street,
  addressCountry: "JP",
} as const;
export const PARENT_ORG_SCHEMA = { "@type": "Organization", name: OPERATOR.name, url: OPERATOR.url } as const;

/** 同じ会社が葛飾区で運営している、住まいのほかの工事のサイト */
export const GROUP_SITES = [
  { name: "葛飾給湯サービス", url: "https://www.katsushika-kyuto.com", what: "給湯器の交換", note: "ガス給湯器・エコジョーズ・エコキュートの機種と価格、補助金" },
  { name: "SOLAR SHIFT", url: "https://www.solarshift.jp", what: "太陽光発電・蓄電池", note: "葛飾区・東京都の補助金の確認と、導入のご相談" },
] as const;

export const AREA_NAME = "全国";
export const AREA_PREF = "";

export const OG_IMAGE = "/og-image.jpg";

// 構造化データ（areaServed）用の対応エリア。主対象は東京都葛飾区、1都6県のご相談にも対応
export const AREA_SERVED_SCHEMA = [
  { "@type": "City", name: "葛飾区", containedInPlace: { "@type": "State", name: "東京都" } },
  ...["東京都", "千葉県", "埼玉県", "神奈川県", "群馬県", "栃木県", "茨城県"].map((name) => ({
    "@type": "AdministrativeArea",
    name,
  })),
];

/** 上のメニュー（1280px 以上。1行に収まる数だけ） */
export const NAV_LINKS = [
  { label: "工事の種類", href: "/services" },
  { label: "料金", href: "/price" },
  { label: "施工実績", href: "/works" },
  { label: "お悩みから選ぶ", href: "/problems" },
  { label: "壁紙・床", href: "/interior" },
  { label: "原状回復", href: "/restoration" },
  { label: "会社・施設の方", href: "/business" },
  { label: "葛飾区の町", href: "/area/katsushika" },
  { label: "会社情報", href: "/about" },
];

/** スマホ・タブレットのメニュー */
export const MENU_LINKS = [
  ...NAV_LINKS.slice(0, -1),
  { label: "ご依頼の流れ", href: "/flow" },
  { label: "よくある質問", href: "/faq" },
  { label: "コラム", href: "/column" },
  { label: "ブログ", href: "/blog" },
  { label: "会社情報", href: "/about" },
];
