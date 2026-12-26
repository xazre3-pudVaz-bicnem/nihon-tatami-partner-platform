/**
 * 料金の目安の表（/price の表・構造化データと、料金の計算の部品が使う）。金額はここだけを直す。
 * すべて税込の目安。計算（components/price/PriceCalculator.tsx）は「◯◯円〜」の行の数字をそのまま使う
 */
export type PriceRow = { service: string; price: string; unit: string; note: string };

export const TATAMI_PRICES: PriceRow[] = [
  { service: "畳 裏返し", price: "3,300円〜", unit: "1枚あたり（税込）", note: "使用2〜3年の畳表が対象" },
  { service: "畳 表替え（中国産い草）", price: "4,500円〜", unit: "1枚あたり（税込）", note: "コスト重視" },
  { service: "畳 表替え（国産い草・機械すき）", price: "5,500円〜", unit: "1枚あたり（税込）", note: "標準グレード" },
  { service: "畳 表替え（国産い草・手刈り）", price: "8,000円〜", unit: "1枚あたり（税込）", note: "高品質グレード" },
  { service: "畳 表替え（和紙畳）", price: "8,000円〜", unit: "1枚あたり（税込）", note: "耐久・撥水性重視" },
  { service: "畳 表替え（樹脂畳）", price: "9,000円〜", unit: "1枚あたり（税込）", note: "水拭き可能" },
  { service: "畳 新調（建材床・国産い草）", price: "15,000円〜", unit: "1枚あたり（税込）", note: "床+表+縁" },
  { service: "畳 新調（わら床・国産い草）", price: "20,000円〜", unit: "1枚あたり（税込）", note: "旅館・茶室向け" },
  { service: "畳 新調（建材床・和紙畳）", price: "18,000円〜", unit: "1枚あたり（税込）", note: "ペット・子育て向け" },
  { service: "縁なし畳（和紙・半畳）", price: "8,000円〜", unit: "1枚あたり（税込）", note: "和モダン" },
  { service: "縁なし畳（樹脂・半畳）", price: "10,000円〜", unit: "1枚あたり（税込）", note: "水拭き可能" },
  { service: "琉球畳（七島い草）", price: "18,000円〜", unit: "1枚あたり（税込）", note: "旅館・茶室向け高品質" },
  { service: "紋縁・特注縁", price: "別途見積もり", unit: "—", note: "寺社・旅館向け" },
];

export const BUILDING_PRICES: PriceRow[] = [
  { service: "ふすま張替え（量産紙）", price: "3,000円〜", unit: "1枚あたり（税込）", note: "賃貸・標準" },
  { service: "ふすま張替え（上級・鳥の子）", price: "別途見積もり", unit: "—", note: "格式ある空間向け" },
  { service: "障子張替え（普通紙）", price: "2,000円〜", unit: "1枚あたり（税込）", note: "標準" },
  { service: "障子張替え（強化・プラ障子紙）", price: "別途見積もり", unit: "—", note: "破れにくい" },
  { service: "網戸張替え（標準ネット）", price: "2,500円〜", unit: "1枚あたり（税込）", note: "18・20メッシュ" },
  { service: "網戸張替え（ペット・防虫・防塵）", price: "別途見積もり", unit: "—", note: "機能性ネット" },
];

export const INTERIOR_PRICES: PriceRow[] = [
  { service: "クロス張替え（壁・量産）", price: "800円〜", unit: "m²あたり（税込）", note: "スタンダード" },
  { service: "クロス張替え（天井）", price: "900円〜", unit: "m²あたり（税込）", note: "" },
  { service: "機能性クロス（防汚・消臭等）", price: "1,200円〜", unit: "m²あたり（税込）", note: "目的に応じて" },
  { service: "フローリング張替え（上貼り）", price: "5,000円〜", unit: "m²あたり（税込）", note: "下地が健全な場合" },
  { service: "フローリング張替え（張替え）", price: "8,000円〜", unit: "m²あたり（税込）", note: "下地補修含む" },
  { service: "クッションフロア張替え", price: "2,500円〜", unit: "m²あたり（税込）", note: "水回りに多用" },
  { service: "フロアタイル張替え", price: "4,000円〜", unit: "m²あたり（税込）", note: "" },
];

export const RESTORATION_PRICES: PriceRow[] = [
  { service: "賃貸退去後の原状回復（1R・畳含む）", price: "50,000円〜", unit: "一式（税込）", note: "範囲により変動" },
  { service: "賃貸退去後の原状回復（1LDK）", price: "100,000円〜", unit: "一式（税込）", note: "範囲により変動" },
  { service: "賃貸退去後の原状回復（2DK・畳2室）", price: "120,000円〜", unit: "一式（税込）", note: "畳・建具・クロス含む" },
  { service: "店舗退去後の原状回復", price: "別途見積もり", unit: "—", note: "規模・状況により大きく変動" },
  { service: "不動産売買前の内装整備", price: "別途見積もり", unit: "—", note: "複合施工一括対応可" },
  { service: "店舗内装（小上がり造作含む）", price: "別途見積もり", unit: "—", note: "規模により変動" },
];

/** すべての料金の行。お悩み・案内のページは、行の名前（service）で引く（lib/guide.ts の priceLines） */
export const ALL_PRICES: PriceRow[] = [...TATAMI_PRICES, ...BUILDING_PRICES, ...INTERIOR_PRICES, ...RESTORATION_PRICES];

/** 「5,500円〜」→ 5500。金額の無い行（別途見積もり）は null */
export function yenFrom(row: PriceRow): number | null {
  const m = row.price.match(/^([\d,]+)円〜$/);
  return m ? Number(m[1].replace(/,/g, "")) : null;
}
