import type { GuideSource } from "@/lib/guide";

/**
 * 葛飾区の町ごとの数字と窓口。葛飾区のページ（/area/katsushika と、その下の町・工事のページ）は、数字をここから出す。
 * 確かめた日：2026-12-26。数字は下の KATSUSHIKA_SOURCES の資料のとおりに書き写し、合計は計算で出す（書き写さない）。
 *
 * 直しどき
 * - 都営住宅の戸数：毎年、3月31日現在の一覧が公開される（東京都住宅政策本部）
 * - 分譲マンションの数：区の実態調査（令和4年度）の次の調査が出たとき
 * - 高齢者総合相談センターの場所と電話：区の一覧のページの更新日を見る
 * - 住まいの割合（持ち家・一戸建て）：次の住宅基本計画が出たとき
 */
export const KATSUSHIKA_SOURCES = {
  mansion: { label: "葛飾区「分譲マンション実態調査報告書」（令和5年3月、PDF）", url: "https://www.city.katsushika.lg.jp/_res/projects/default_project/_page_/001/029/526/honpen.pdf" },
  housing: { label: "葛飾区「第4次葛飾区住宅基本計画」（令和4年2月、PDF）", url: "https://www.city.katsushika.lg.jp/_res/projects/default_project/_page_/001/028/279/keikaku.pdf" },
  toeiList: { label: "東京都住宅政策本部「都営住宅団地一覧 葛飾区」（令和8年3月31日現在、PDF）", url: "https://www.juutakuseisaku.metro.tokyo.lg.jp/documents/d/juutakuseisaku/toju_katsushika_080331" },
  urList: { label: "UR賃貸住宅「東京都の物件一覧」", url: "https://www.ur-net.go.jp/chintai/kanto/tokyo/list/" },
  jkkList: { label: "JKK東京「公社住宅の新築年月日一覧 葛飾区」（PDF）", url: "https://www.to-kousya.or.jp/content/000046287.pdf" },
  care: { label: "葛飾区「高齢者総合相談センター（地域包括支援センター）について」", url: "https://www.city.katsushika.lg.jp/kenkou/1000052/1015540/1015641.html" },
  tateishi: { label: "葛飾区「立石駅北口地区第一種市街地再開発事業」", url: "https://www.city.katsushika.lg.jp/planning/1003609/1003628/1015071.html" },
} as const satisfies Record<string, GuideSource>;

/** 町名・丁目、分譲マンションの棟数（令和4年6月15日時点。old は建ってから30年以上）、都営住宅の箇所数と戸数（令和8年3月31日現在） */
type District = { name: string; chome: string; mansions: number; old: number; toeiSites: number; toeiUnits: number };

type Town = { name: string; reading: string; stations: string; districts: District[] };

const d = (name: string, chome: string, mansions: number, old: number, toeiSites = 0, toeiUnits = 0): District => ({ name, chome, mansions, old, toeiSites, toeiUnits });

/** 並び順は、対応エリアの一覧（葛飾区のページ・/area）に出す順 */
export const TOWNS = {
  kameari: { name: "亀有", reading: "かめあり", stations: "亀有駅（常磐線・千代田線直通）", districts: [d("亀有", "1〜5丁目", 67, 22, 14, 1118), d("西亀有", "1〜4丁目", 19, 13, 27, 1197)] },
  kanamachi: { name: "金町", reading: "かなまち", stations: "金町駅（常磐線・千代田線直通）、京成金町駅", districts: [d("金町", "1〜6丁目", 64, 35, 4, 209), d("東金町", "1〜8丁目", 33, 15, 10, 627), d("新宿（にいじゅく）", "1〜6丁目", 25, 12, 3, 1333)] },
  shibamata: { name: "柴又", reading: "しばまた", stations: "柴又駅（京成金町線）、新柴又駅（北総線）", districts: [d("柴又", "1〜7丁目", 38, 21, 10, 304)] },
  takasago: { name: "高砂", reading: "たかさご", stations: "京成高砂駅（京成本線・京成金町線・北総線）", districts: [d("高砂", "1〜8丁目", 35, 17, 2, 1143)] },
  aoto: { name: "青戸", reading: "あおと", stations: "青砥駅（京成本線・京成押上線）", districts: [d("青戸", "1〜8丁目", 65, 32, 6, 411)] },
  tateishi: { name: "立石", reading: "たていし", stations: "京成立石駅（京成押上線）", districts: [d("立石", "1〜8丁目", 73, 29, 1, 176), d("東立石", "1〜4丁目", 31, 14)] },
  yotsugi: { name: "四つ木", reading: "よつぎ", stations: "四ツ木駅（京成押上線）", districts: [d("四つ木", "1〜5丁目", 35, 11), d("東四つ木", "1〜4丁目", 28, 10, 2, 252)] },
  horikiri: { name: "堀切", reading: "ほりきり", stations: "堀切菖蒲園駅（京成本線）", districts: [d("堀切", "1〜8丁目", 64, 30, 4, 146), d("東堀切", "1〜3丁目", 11, 8, 7, 698), d("小菅", "1〜4丁目", 16, 6, 1, 58)] },
  ohanajaya: { name: "お花茶屋", reading: "おはなぢゃや", stations: "お花茶屋駅（京成本線）", districts: [d("お花茶屋", "1〜3丁目", 14, 8, 1, 225), d("白鳥", "1〜4丁目", 52, 25, 7, 568), d("宝町", "1〜2丁目", 19, 9)] },
  shinkoiwa: { name: "新小岩", reading: "しんこいわ", stations: "新小岩駅（総武線）", districts: [d("新小岩", "1〜4丁目", 48, 23), d("東新小岩", "1〜8丁目", 67, 23, 2, 114), d("西新小岩", "1〜5丁目", 31, 16, 3, 1218)] },
  okudo: { name: "奥戸", reading: "おくど", stations: "新小岩駅・青砥駅などからのバス", districts: [d("奥戸", "1〜9丁目", 28, 11, 4, 451), d("細田", "1〜5丁目", 6, 1, 1, 48), d("鎌倉", "1〜4丁目", 17, 9, 7, 246)] },
  mizumoto: { name: "水元", reading: "みずもと", stations: "金町駅・亀有駅からのバス", districts: [d("水元", "1〜5丁目", 13, 7), d("東水元", "1〜6丁目", 9, 4), d("西水元", "1〜6丁目", 4, 2, 2, 342), d("南水元", "1〜4丁目", 10, 6, 7, 1180)] },
} as const satisfies Record<string, Town>;

export type TownSlug = keyof typeof TOWNS;

export const TOWN_SLUGS = Object.keys(TOWNS) as TownSlug[];

export const num = (value: number): string => value.toLocaleString("ja-JP");

const total = (districts: readonly District[]) => {
  const sum = (key: "mansions" | "old" | "toeiSites" | "toeiUnits") => districts.reduce((all, x) => all + x[key], 0);
  return { mansions: sum("mansions"), old: sum("old"), toeiSites: sum("toeiSites"), toeiUnits: sum("toeiUnits") };
};

/** 町のページが受け持つ範囲（亀有のページなら、亀有と西亀有）の合計 */
export const townTotal = (slug: TownSlug) => total(TOWNS[slug].districts);

/** 区の全体。分譲マンションは調査の合計（922棟・419棟）と、都営住宅は一覧の125か所・12,064戸と合う */
export const WARD_TOTAL = total(TOWN_SLUGS.flatMap((slug) => TOWNS[slug].districts));

/** 高齢者総合相談センター（地域包括支援センター）：名前 → 場所と電話 */
export const CENTERS = {
  亀有: "亀有4-31-18 ケイハイツI 105、03-6240-7630",
  お花茶屋: "お花茶屋2-4-23 センターフィールドビル101、03-6662-7907",
  新宿: "新宿2-16-4、03-3826-8726",
  金町: "東金町1-36-1-108（UR金町駅前団地1号棟）、03-3826-5031",
  柴又: "柴又1-47-7-102、03-5876-9531",
  高砂: "高砂3-27-12、03-5889-8600",
  青戸: "青戸3-13-19、03-5629-5719",
  立石: "立石6-19-10 S・Kビル1階、03-6657-6140",
  東四つ木: "東四つ木2-27-1、03-5698-2204",
  堀切: "堀切2-66-17、03-3697-7815",
  奥戸: "奥戸3-25-1、03-5670-5212",
  新小岩: "新小岩1-49-10 第5デリカビル1階、03-5879-9328",
  水元: "水元1-26-20、03-3826-2419",
  水元公園: "南水元4-27-13 藤屋ビル1階、03-6231-3567",
} as const;
export type CenterName = keyof typeof CENTERS;
