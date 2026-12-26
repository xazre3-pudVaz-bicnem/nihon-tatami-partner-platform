import { PRIMARY_AREA_SLUG } from "@/data/areas";

/**
 * エリアのページのうち、検索の対象（index・サイトマップ）にするもの。
 *
 * 市区×サービスのページは、地名以外の文がほぼ同じ（2026-12-26 に本番で測って 98% が同じ）。約2,000件を検索に出すと、
 * サイト全体が「地名だけを替えたページの集まり」と見られるため、葛飾区と、隣り合う市区だけを出す。
 * ページは残し（リンクからは開ける）、noindex にするだけ。その市区にしか当てはまらない内容（実例・地域の事情）を書いたら、下の一覧に足す。
 */
const INDEXED_CITIES: Record<string, readonly string[]> = {
  tokyo: ["adachi", "edogawa", "sumida"],
  chiba: ["matsudo", "ichikawa"],
  saitama: ["misato", "yashio"],
};
const INDEXED_SERVICE_PREFECTURES: readonly string[] = [PRIMARY_AREA_SLUG, "tokyo"];

export function isIndexedArea(prefecture: string, city?: string, service?: string): boolean {
  if (prefecture === PRIMARY_AREA_SLUG) return true;
  if (city) return !service && (INDEXED_CITIES[prefecture]?.includes(city) ?? false);
  return service ? INDEXED_SERVICE_PREFECTURES.includes(prefecture) : true;
}

/** generateMetadata の戻り値に足す */
export const areaRobots = (indexed: boolean) => (indexed ? {} : { robots: { index: false, follow: true } });
