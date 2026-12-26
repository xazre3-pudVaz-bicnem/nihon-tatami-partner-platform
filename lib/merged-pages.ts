/**
 * 同じ検索意図のページを、1つのページにまとめた記録（2026-12-26）。
 *
 * それまでは「畳のカビ」だけで固定ページ3・コラム3・ブログ3があり、同じ検索でサイトの中のページどうしが競っていた。
 * 1つの検索意図を1つの URL だけが受け持つようにし、まとめた側（左）は、残した側（右）へ恒久的に転送する。
 *
 * 使う所：
 * - next.config.ts …… 転送（308）。ここに書いた先が、さらにまとめられていないこと（下の resolveMerged が1回で決まること）
 * - lib/blog.ts …… まとめたブログの記事を、一覧・カテゴリ・関連記事・sitemap.xml に出さない。
 *   記事のファイル（content/blog）は残す（毎日の自動投稿が、同じ題名の記事をまた作らないための照合に使う）
 * - app/blog/[slug] …… 記事の本文の中のリンクを、残した側に直して出す（Vercel Blob の記事は、公開したあとに直さないため）
 *
 * 足すとき：残した側に、まとめる側にしかない内容を移してから、ここに1行足し、まとめた側のページのファイル・データを消す。
 * 戻すとき：行を消し、Git の履歴からページを戻す。lib/daily-post-owned.ts の検索語も、残した側に移す。
 */

/** 対象の方ごとのページ → 法人・施設向け（/business）と、葛飾区の畳工事 */
const AUDIENCE: Record<string, string> = {
  "/for-homeowner": "/area/katsushika",
  "/for-rental-owner": "/business/rental-owner",
  "/for-real-estate-company": "/business/real-estate",
  "/for-ryokan": "/business/ryokan",
  "/for-temple": "/business/temple-shrine",
  "/for-store": "/business/store",
};

/** お悩み（/needs）→ 症状は /problems、目的は /purpose、空室対策は /business/vacancy-measures */
const NEEDS: Record<string, string> = {
  "/needs": "/problems",
  "/needs/mold": "/problems/tatami-mold",
  "/needs/dani": "/problems/tatami-dani",
  "/needs/sasakure": "/problems/tatami-sasakure",
  "/needs/sunken-tatami": "/problems/tatami-sunken",
  "/needs/pet": "/purpose/pet-friendly-room",
  "/needs/children": "/column/tatami-for-baby-child",
  "/needs/elderly": "/purpose/elderly-friendly-room",
  "/needs/vacant-room": "/business/vacancy-measures",
  "/needs/before-sale": "/purpose/before-property-sale",
  "/needs/before-guest-arrival": "/business/ryokan",
  "/purpose/vacancy-measures": "/business/vacancy-measures",
  "/purpose/after-moving-out": "/restoration/rental",
  "/purpose/before-peak-season": "/business/ryokan",
  "/problems/rental-vacancy": "/business/vacancy-measures",
};

/** 工事・素材・料金 */
const SERVICES: Record<string, string> = {
  "/wallpaper": "/interior/cross",
  "/flooring": "/interior/floor",
  "/fusuma/replacement": "/fusuma",
  "/fusuma/price": "/fusuma",
  "/fusuma/for-rental": "/column/rental-tatami-guide-tenant",
  "/fusuma/for-ryokan": "/business/ryokan",
  "/fusuma/for-temple-shrine": "/business/temple-shrine",
  "/shoji/replacement": "/shoji",
  "/shoji/price": "/shoji",
  "/shoji/for-rental": "/column/rental-tatami-guide-tenant",
  "/shoji/for-ryokan": "/business/ryokan",
  "/shoji/for-temple-shrine": "/business/temple-shrine",
  "/restoration/owner": "/business/rental-owner",
  "/restoration/management-company": "/business/property-management",
  "/guide/tatami-price-guide": "/price",
  "/area/katsushika/price-estimate": "/area/katsushika/guide-tatami-price",
  "/materials/japanese-igusa": "/materials/igusa",
  "/materials/chinese-igusa": "/materials/igusa",
  "/materials/washi": "/services/washi-tatami",
  "/materials/resin": "/services/resin-tatami",
  "/materials/herinashi": "/services/herinashi-tatami",
  "/materials/ryukyu": "/services/ryukyu-tatami",
  "/materials/color-tatami": "/services/color-tatami",
  "/materials/pet-resistant": "/purpose/pet-friendly-room",
  "/materials/mold-resistant": "/problems/tatami-mold",
  "/materials/durable-tatami": "/materials",
};

/**
 * 地域の名前だけが違う写し → 受け持つページ。
 * 「葛飾区で畳のカビに…」「東京都の畳のカビ…」は、地名のほかに「畳のカビ」と違う内容が無かった。
 * 葛飾区の事情（低地の湿気など）は、受け持つページの中に1区画で書く。地域のページは、町（/area/katsushika/kameari など）と工事だけにする
 */
const AREA_COPIES: Record<string, string> = {
  "/area/katsushika/tatami": "/area/katsushika",
  "/area/katsushika/washi-tatami": "/services/washi-tatami",
  "/area/katsushika/resin-tatami": "/services/resin-tatami",
  "/area/katsushika/for-homeowner": "/area/katsushika",
  "/area/katsushika/corporate": "/business",
  "/area/katsushika/for-rental-owner": "/business/rental-owner",
  "/area/katsushika/for-real-estate": "/business/real-estate",
  "/area/katsushika/for-property-management": "/business/property-management",
  "/area/katsushika/bulk-order": "/business/property-management",
  "/area/katsushika/for-ryokan": "/business/ryokan",
  "/area/katsushika/for-temple-shrine": "/business/temple-shrine",
  "/area/katsushika/for-store": "/business/store",
  "/area/katsushika/vacancy-measures": "/business/vacancy-measures",
  "/area/katsushika/before-move-in": "/purpose/before-moving-in",
  "/area/katsushika/seasonal-maintenance": "/guide/tatami-maintenance",
  "/area/katsushika/guide-tatami-maintenance": "/guide/tatami-maintenance",
  "/area/katsushika/guide-tatami-buying": "/guide/how-to-choose-tatami",
  "/area/katsushika/problems/tatami-mold": "/problems/tatami-mold",
  "/area/katsushika/problems/tatami-dani": "/problems/tatami-dani",
  "/area/katsushika/problems/tatami-sasakure": "/problems/tatami-sasakure",
  "/area/katsushika/problems/tatami-smell": "/problems/tatami-smell",
  "/area/katsushika/problems/tatami-sunken": "/problems/tatami-sunken",
  "/area/katsushika/problems/tatami-discoloration": "/problems/tatami-discoloration",
  "/area/katsushika/problems/pet-urine": "/problems/tatami-pet-urine",
  "/area/katsushika/problems/tatami-edge-damage": "/problems/tatami-edge-damage",
  "/area/katsushika/problems/tatami-gap": "/problems/tatami-gap",
  "/area/katsushika/problems/tatami-flood-damage": "/problems/tatami-flood-damage",
  "/area/katsushika/problems/tatami-for-wheelchair": "/area/katsushika/kaigo-jutaku-kaishu",
  "/area/katsushika/problems/tatami-renovation": "/interior/house-renovation",
  "/area/tokyo/problems/tatami-mold": "/problems/tatami-mold",
  "/area/tokyo/problems/pet-urine": "/problems/tatami-pet-urine",
  "/area/tokyo/for-homeowner": "/area/tokyo",
  "/area/tokyo/katsushika": "/area/katsushika",
  "/area/tokyo/for-rental-owner": "/business/rental-owner",
  "/area/tokyo/for-real-estate": "/business/real-estate",
  "/area/tokyo/for-property-management": "/business/property-management",
  "/area/kanagawa/for-homeowner": "/area",
  "/area/kanagawa/for-rental-owner": "/business/rental-owner",
  "/area/chiba/for-homeowner": "/area/chiba",
  "/area/chiba/for-rental-owner": "/business/rental-owner",
};

/**
 * 工事の例のページ（/works/◯◯）→ 受け持つ工事のページ。
 * 実際の現場の記録ではないのに、相談の内容・施工後の変化・担当者のコメントまで書いてあり、施工の実績のように読めた。
 * 工事の内容・料金と日数の目安だけを /works の「工事の例」にまとめ、個別のページはやめた
 */
const WORK_EXAMPLES: Record<string, string> = {
  "/works/house-tatami-omotegae-01": "/services/tatami-omotegae",
  "/works/house-tatami-omotegae-02": "/services/washi-tatami",
  "/works/house-tatami-omotegae-03": "/purpose/before-ceremony",
  "/works/rental-tatami-restoration-01": "/restoration/rental",
  "/works/rental-tatami-restoration-02": "/restoration/rental",
  "/works/rental-tatami-restoration-03": "/restoration/rental",
  "/works/ryokan-tatami-01": "/business/ryokan",
  "/works/ryokan-tatami-02": "/business/ryokan",
  "/works/ryokan-tatami-03": "/business/ryokan",
  "/works/temple-tatami-01": "/business/temple-shrine",
  "/works/temple-tatami-02": "/business/temple-shrine",
  "/works/shrine-tatami-01": "/business/temple-shrine",
  "/works/store-japanese-room-01": "/business/store",
  "/works/store-japanese-room-02": "/business/store",
  "/works/fusuma-replacement-01": "/fusuma",
  "/works/fusuma-replacement-02": "/fusuma",
  "/works/shoji-replacement-01": "/shoji/strong-paper",
  "/works/shoji-replacement-02": "/shoji/strong-paper",
  "/works/apartment-restoration-01": "/restoration/rental",
  "/works/apartment-restoration-02": "/purpose/pet-friendly-room",
  "/works/apartment-restoration-03": "/restoration/rental",
  "/works/office-restoration-01": "/restoration/store",
  "/works/office-restoration-02": "/restoration/store",
  "/works/store-interior-01": "/interior/store-interior",
  "/works/store-interior-02": "/interior/store-interior",
  "/works/vacant-room-renovation-01": "/business/vacancy-measures",
  "/works/vacant-room-renovation-02": "/business/vacancy-measures",
  "/works/vacant-room-renovation-03": "/business/vacancy-measures",
  "/works/mansion-tatami-01": "/services/washi-tatami",
  "/works/mansion-tatami-02": "/interior/house-renovation",
  "/works/herinashi-installation-01": "/services/herinashi-tatami",
  "/works/washi-tatami-01": "/services/washi-tatami",
};

/** コラム → 工事・お悩み・目的のページか、残したコラム */
const COLUMNS: Record<string, string> = {
  "tatami-omotegae-uragaeshi-shinchou": "/compare/omotegae-uragaeshi-shinchou",
  "tatami-cost-comparison": "/compare/omotegae-uragaeshi-shinchou",
  "tatami-omotegae-guide": "/services/tatami-omotegae",
  "tatami-omotegae-cost": "/services/tatami-omotegae",
  "tatami-uragaeshi-guide": "/services/tatami-uragaeshi",
  "tatami-shinchou-guide": "/services/tatami-shinchou",
  "tatami-shinchou-cost": "/services/tatami-shinchou",
  "tatami-price-guide": "/price",
  "tatami-maintenance-tips": "/guide/tatami-maintenance",
  "tatami-maintenance-guide": "/guide/tatami-maintenance",
  "tatami-cleaning-guide": "/guide/tatami-maintenance",
  "igusa-vs-washi-vs-resin": "/compare/igusa-washi-resin",
  "washi-tatami-merit": "/services/washi-tatami",
  "resin-tatami-merit": "/services/resin-tatami",
  "herinashi-tatami-guide": "/services/herinashi-tatami",
  "ryukyu-tatami-guide": "/services/ryukyu-tatami",
  "color-tatami-guide": "/services/color-tatami",
  "katsushika-ryukyu-tatami": "/area/katsushika/herinashi-tatami",
  "katsushika-washi-tatami-merit": "/services/washi-tatami",
  "katsushika-washi-resin-tatami": "/compare/igusa-washi-resin",
  "washi-tatami-vs-resin-tatami": "/compare/igusa-washi-resin",
  "tatami-mold-prevention": "/problems/tatami-mold",
  "tatami-dani-prevention": "/problems/tatami-dani",
  "tatami-smell-guide": "/problems/tatami-smell",
  "tatami-smell-causes-solutions": "/problems/tatami-smell",
  "tatami-sunken-guide": "/problems/tatami-sunken",
  "flooring-repair-guide": "/problems/floor-scratch",
  "katsushika-tatami-mold-dani": "/problems/tatami-mold",
  "katsushika-tatami-kabi-taisaku": "/problems/tatami-mold",
  "tatami-for-pets": "/purpose/pet-friendly-room",
  "tatami-for-children": "/column/tatami-for-baby-child",
  "tatami-for-elderly": "/purpose/elderly-friendly-room",
  "tatami-for-elderly-care": "/purpose/elderly-friendly-room",
  "tatami-before-ceremony": "/purpose/before-ceremony",
  "before-peak-season-tatami": "/business/ryokan",
  "modern-japanese-room": "/purpose/modern-japanese-room",
  "tatami-room-modern-design": "/purpose/modern-japanese-room",
  "property-sale-renovation": "/purpose/before-property-sale",
  "tatami-real-estate-value": "/purpose/before-property-sale",
  "katsushika-real-estate-before-sale-tatami": "/purpose/before-property-sale",
  "fusuma-replacement-price": "/fusuma",
  "fusuma-design-guide": "/column/fusuma-type-material-guide",
  "shoji-replacement-price": "/shoji",
  "shoji-paper-types": "/column/shoji-type-material-guide",
  "katsushika-fusuma-shoji-timing": "/services/fusuma-shoji-amido",
  "katsushika-fusuma-shoji-guide": "/services/fusuma-shoji-amido",
  "japanese-room-renovation": "/interior/house-renovation",
  "wallpaper-replacement-price": "/interior/cross",
  "interior-and-tatami-package": "/interior",
  "restoration-tatami-cost": "/restoration/rental",
  "restoration-cost-guide": "/restoration/rental",
  "rental-restoration-checklist": "/restoration/rental",
  "owner-restoration-guide": "/business/rental-owner",
  "management-company-restoration": "/business/property-management",
  "store-restoration-guide": "/restoration/store",
  "tatami-before-moving-out": "/column/rental-tatami-guide-tenant",
  "katsushika-rental-tatami-restoration": "/column/rental-tatami-guide-tenant",
  "katsushika-chintai-genjo-kaifuku": "/column/rental-tatami-guide-tenant",
  "management-company-efficiency": "/business/property-management",
  "property-management-tatami-workflow": "/business/property-management",
  "katsushika-property-management-tatami": "/business/property-management",
  "real-estate-tatami-strategy": "/business/real-estate",
  "vacancy-measures-tatami": "/business/vacancy-measures",
  "ryokan-tatami-maintenance": "/business/ryokan",
  "tatami-inn-hotel-quality": "/business/ryokan",
  "temple-tatami-guide": "/business/temple-shrine",
  "shrine-tatami-guide": "/business/temple-shrine",
  "tatami-temple-shrine-tradition": "/business/temple-shrine",
  "store-japanese-space": "/business/store",
  "tatami-store-restaurant-design": "/business/store",
  "bulk-order-tatami-cost": "/business/property-management",
  "katsushika-tatami-price-guide": "/area/katsushika/guide-tatami-price",
  "katsushika-tatami-price-souba": "/area/katsushika/guide-tatami-price",
  "katsushika-tatami-omotegae-timing": "/column/tatami-timing",
  "tatami-lifespan": "/column/tatami-timing",
  "tatami-seasonal-care": "/guide/tatami-maintenance",
  "katsushika-tatami-replacement-guide": "/column/tatami-company-selection-guide",
  "katsushika-tatami-diy-vs-pro": "/column/tatami-diy-vs-professional",
  "tatami-and-allergies": "/problems/tatami-dani",
  "katsushika-kominka-tatami": "/interior/house-renovation",
  "katsushika-tatami-color-coordinate": "/services/color-tatami",
  "tatami-history-japan": "/materials/igusa",
};

/** ブログ（2026-06〜10 の自動投稿。同じ題材が「-2」「-3」の形で重なっていた）→ 受け持つページか、残した1本 */
const POSTS: Record<string, string> = {
  "katsushika-tatami-omotegae-basics": "/area/katsushika/tatami-omotegae",
  "tatami-omotegae-before-request": "/area/katsushika/tatami-omotegae",
  "tatami-omotegae-guide": "/services/tatami-omotegae",
  "tatami-omotegae-guide-2": "/services/tatami-omotegae",
  "tatami-omotegae-process-timing": "/services/tatami-omotegae",
  "tatami-uragaeshi-difference": "/services/tatami-uragaeshi",
  "tatami-uragaeshi-difference-2": "/services/tatami-uragaeshi",
  "tatami-shinchou-meaning-guide": "/services/tatami-shinchou",
  "tatami-shinchou-meaning-guide-2": "/services/tatami-shinchou",
  "tatami-shinchou-meaning-guide-3": "/services/tatami-shinchou",
  "tatami-shinchou-meaning-timing": "/services/tatami-shinchou",
  "tatami-shinchou-timing-katsushika": "/area/katsushika/tatami-shinchou",
  "tatami-shinchou-timing-katsushika-2": "/area/katsushika/tatami-shinchou",
  "tatami-shinchou-timing-katsushika-3": "/area/katsushika/tatami-shinchou",
  "tatami-shinchou-timing-katsushika-4": "/area/katsushika/tatami-shinchou",
  "tatami-replacement-katsushika-basics": "/area/katsushika",
  "tatami-replacement-basics-katsushika": "/area/katsushika",
  "tatami-replacement-basics-katsushika-2": "/area/katsushika",
  "tatami-replacement-timing-signs": "/column/tatami-timing",
  "tatami-lifespan-materials-extend": "/column/tatami-timing",
  "tatami-lifespan-materials-extend-2": "/column/tatami-timing",
  "tatami-lifespan-materials-maintenance": "/column/tatami-timing",
  "tatami-lifespan-materials-extension": "/column/tatami-timing",
  "igusa-washi-tatami-difference": "/compare/igusa-washi-resin",
  "igusa-vs-washitsu-tatami-differences": "/compare/igusa-washi-resin",
  "sekisui-tatami-characteristics-usage": "/blog/sekisui-tatami-characteristics-usage-3",
  "sekisui-tatami-characteristics-usage-2": "/blog/sekisui-tatami-characteristics-usage-3",
  "sekisui-tatami-resin-features": "/blog/sekisui-tatami-characteristics-usage-3",
  "daiken-washi-tatami-features-merits": "/blog/daiken-tatami-washi-characteristics-merits",
  "daiken-washi-tatami-features-merits-2": "/blog/daiken-tatami-washi-characteristics-merits",
  "daiken-washi-tatami-features-merits-3": "/blog/daiken-tatami-washi-characteristics-merits",
  "edgenashi-tatami-merits-precautions": "/services/herinashi-tatami",
  "rimless-tatami-merits-cautions": "/services/herinashi-tatami",
  "ryukyu-tatami-modern-washitsu": "/blog/ryukyu-tatami-modern-washitsu-2",
  "flooring-to-tatami-renovation-guide": "/blog/flooring-to-tatami-reform-guide",
  "flooring-to-tatami-renovation-guide-2": "/blog/flooring-to-tatami-reform-guide",
  "washitsu-reform-process-guide": "/interior/house-renovation",
  "washitsu-reform-susumemkata": "/interior/house-renovation",
  "how-to-plan-washitsu-renovation-katsushika": "/interior/house-renovation",
  "tatami-mold-prevention-care": "/problems/tatami-mold",
  "tatami-mold-prevention-care-2": "/problems/tatami-mold",
  "tatami-mold-prevention-care-3": "/problems/tatami-mold",
  "tatami-sunburn-discoloration-causes-solutions": "/problems/tatami-discoloration",
  "tatami-sunburn-discoloration-prevention": "/problems/tatami-discoloration",
  "tatami-discoloration-sunlight-care": "/problems/tatami-discoloration",
  "tatami-damage-repair-options": "/blog/tatami-damage-repair-options-2",
  "tatami-damage-options-katsushika": "/blog/tatami-damage-repair-options-2",
  "katsushika-climate-tatami-humidity": "/guide/tatami-maintenance",
  "katsushika-climate-tatami-humidity-dryness": "/guide/tatami-maintenance",
  "washitsu-maintenance-habits-long-clean": "/guide/tatami-maintenance",
  "tatami-care-habits-katsushika": "/guide/tatami-maintenance",
  "gensoku-kaifuku-tatami-kiso": "/column/rental-tatami-guide-tenant",
  "genjo-kaifuku-tatami-basics": "/column/rental-tatami-guide-tenant",
  "rental-tatami-exchange-before-after": "/restoration/rental",
  "rental-tatami-exchange-move-in-out": "/restoration/rental",
  "rental-tatami-exchange-guide": "/restoration/rental",
  "real-estate-tatami-renovation-guide": "/business/property-management",
  "real-estate-tatami-construction-flow": "/business/property-management",
  "real-estate-management-tatami-workflow": "/business/property-management",
  "ryokan-tatami-replacement-points": "/business/ryokan",
  "ryokan-tatami-replacement-points-2": "/business/ryokan",
  "ryokan-tatami-replacement-points-3": "/business/ryokan",
  "temple-shrine-tatami-construction-points": "/business/temple-shrine",
  "temple-shrine-tatami-construction-care": "/business/temple-shrine",
  "temple-shrine-tatami-considerations": "/business/temple-shrine",
  "kaigo-shisetsu-washitsu-maintenance": "/blog/kaigo-facility-tatami-maintenance",
  "tatami-construction-cost-guide": "/area/katsushika/guide-tatami-price",
  "tatami-construction-cost-guide-2": "/area/katsushika/guide-tatami-price",
  "tatami-construction-cost-estimate": "/area/katsushika/guide-tatami-price",
  "how-to-choose-tatami-contractor": "/column/tatami-company-selection-guide",
  "katsushika-tatami-contractor-selection": "/column/tatami-company-selection-guide",
  "tatami-contractor-selection-guide": "/column/tatami-company-selection-guide",
  "tatami-contractor-selection-points": "/column/tatami-company-selection-guide",
};

const under = (prefix: string, map: Record<string, string>) =>
  Object.fromEntries(Object.entries(map).map(([slug, to]) => [`${prefix}${slug}`, to]));

/** まとめた URL → 残した URL */
export const MERGED_PAGES: Record<string, string> = {
  ...AUDIENCE,
  ...NEEDS,
  ...SERVICES,
  ...AREA_COPIES,
  ...WORK_EXAMPLES,
  ...under("/column/", COLUMNS),
  ...under("/blog/", POSTS),
};

/** 葛飾区の「町 × 工事」のページ（12の町 × 11工事）→ 町のページ。町と工事の文を合わせただけで、その組み合わせにしか無い内容が無かった */
const TOWNS = ["kameari", "kanamachi", "shibamata", "takasago", "aoto", "tateishi", "yotsugi", "horikiri", "ohanajaya", "shinkoiwa", "okudo", "mizumoto"];

/**
 * 市区 × 工事と、市区だけのページ（1都6県で約2,000ページ）→ 都県か、近くの市区のページ。
 * 市区の名前のほかは、文がほとんど同じだった（98%）。専用のページは、その市区にしか当てはまらない内容（古い畳の捨て方と手数料、団地）を
 * 確かめて書いた、下の7市区だけ（data/neighbour-areas.ts）。市区のページを足したら、ここにも足す
 */
const CITY_PAGES: Record<string, string[]> = {
  tokyo: ["adachi", "edogawa", "sumida"],
  chiba: ["matsudo", "ichikawa"],
  saitama: ["misato", "yashio"],
};
/** 都県のページも持たない県 → 対応エリア（/area） */
const FAR_PREFECTURES = ["kanagawa", "gunma", "tochigi", "ibaraki"];

/** next.config.ts の書き方（path-to-regexp）。上から順に当てるので、MERGED_PAGES と、埼玉・葛飾の独自ページの転送の後に置く */
export const AREA_REDIRECTS: { source: string; destination: string }[] = [
  { source: `/area/katsushika/:town(${TOWNS.join("|")})/:service`, destination: "/area/katsushika/:town" },
  { source: `/area/:pref(${FAR_PREFECTURES.join("|")})/:rest*`, destination: "/area" },
  ...Object.entries(CITY_PAGES).flatMap(([pref, cities]) => [
    { source: `/area/${pref}/:city(${cities.join("|")})/:service`, destination: `/area/${pref}/:city` },
    { source: `/area/${pref}/:city/:service`, destination: `/area/${pref}` },
    { source: `/area/${pref}/:city((?!(?:${cities.join("|")})$)[^/]+)`, destination: `/area/${pref}` },
  ]),
];

/** 上の AREA_REDIRECTS と同じ決まりを、1つの URL に当てる（転送しないページは null） */
function movedArea(path: string): string | null {
  const [, pref, city, service] = path.match(/^\/area\/([a-z]+)(?:\/([^/]+))?(?:\/([^/]+))?$/) ?? [];
  if (!pref) return null;
  if (pref === "katsushika") return service && TOWNS.includes(city) ? `/area/katsushika/${city}` : null;
  if (FAR_PREFECTURES.includes(pref)) return "/area";
  const cities = CITY_PAGES[pref];
  if (!cities || !city) return null;
  if (!cities.includes(city)) return `/area/${pref}`;
  return service ? `/area/${pref}/${city}` : null;
}

/** まとめた URL なら、残した側の URL（まとめていなければ null） */
const mergedInto = (path: string): string | null => MERGED_PAGES[path] ?? movedArea(path);

/** サイトの中の URL を、いまの URL に直す（まとめていなければそのまま。?◯◯ と #◯◯ は、残した側では意味が変わるので外す） */
export function resolveMerged(href: string): string {
  return mergedInto(href.replace(/[?#].*$/, "").replace(/(.)\/$/, "$1")) ?? href;
}

export const isMerged = (path: string): boolean => mergedInto(path) !== null;
