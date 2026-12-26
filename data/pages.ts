import type { Guide } from "@/lib/guide";
import { AREA_PAGES } from "@/data/area-pages";
import { BUSINESS_GUIDE_LIST } from "@/data/business-guides";
import { COLUMNS } from "@/data/column";
import { GUIDE_LIST } from "@/data/guides";
import { PROBLEMS } from "@/data/problems";
import { PURPOSE_PAGES } from "@/data/purpose";
import { SERVICE_GUIDES, type ServiceGuide } from "@/data/service-guides";
import { INTERIOR_GUIDE_LIST } from "@/data/service-guides-interior";
import { RESTORATION_GUIDE_LIST } from "@/data/service-guides-restoration";
import { TATAMI_SERVICE_GUIDES } from "@/data/service-guides-tatami";

/**
 * 案内のページ（lib/guide.ts の形で書いたページ）の一覧。
 *
 * 使う所：
 * - app/sitemap.ts …… URL と、そのページを直した日（updatedAt）
 * - lib/daily-post-topics.ts …… 毎日の記事のテーマが、固定ページと同じ題名にならないかの照合
 * - scripts/test-daily-post-check.ts …… 記事からつなぐページが実在するかの確かめ
 *
 * 新しい一覧のファイルを data/ に足したら、ここにも足す（足さないと、サイトマップに載らない）
 */
export type PageEntry = { path: string; title: string; updatedAt: string };

type Dated = Pick<Guide, "title" | "updatedAt">;

const own = (guides: readonly (Dated & Pick<ServiceGuide, "path">)[]): PageEntry[] =>
  guides.map(({ path, title, updatedAt }) => ({ path, title, updatedAt }));

const under = (base: string, guides: readonly (Dated & Pick<Guide, "slug">)[]): PageEntry[] =>
  guides.map(({ slug, title, updatedAt }) => ({ path: `${base}/${slug}`, title, updatedAt }));

export const GUIDE_PAGES: PageEntry[] = [
  ...own(Object.values(TATAMI_SERVICE_GUIDES)),
  ...own(Object.values(SERVICE_GUIDES)),
  ...own(INTERIOR_GUIDE_LIST),
  ...own(RESTORATION_GUIDE_LIST),
  ...own(BUSINESS_GUIDE_LIST),
  ...own(GUIDE_LIST),
  ...under("/problems", PROBLEMS),
  ...under("/purpose", PURPOSE_PAGES),
  ...under("/column", COLUMNS),
  ...own(AREA_PAGES.map(({ path, guide }) => ({ path, title: guide.title, updatedAt: guide.updatedAt }))),
];
