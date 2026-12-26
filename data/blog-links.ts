import type { ContactTopicId } from "@/lib/contact-fields";
import type { GuideLink } from "@/lib/guide";
import { GUIDE_PAGES } from "@/data/pages";

/** 案内のページへのリンク。文字は、そのページの題名（data/pages.ts） */
function page(path: string): GuideLink {
  const found = GUIDE_PAGES.find((p) => p.path === path);
  if (!found) throw new Error(`案内のページの一覧（data/pages.ts）に無いページです: ${path}`);
  return { label: found.title, href: path };
}

const PRICE: GuideLink = { label: "料金表と、枚数を入れた計算", href: "/price" };

type CategoryGuide = { topic: ContactTopicId; links: GuideLink[] };

const DEFAULT: CategoryGuide = {
  topic: "omotegae",
  links: [page("/services/tatami"), page("/guide/how-to-choose-tatami"), page("/column/tatami-timing"), PRICE],
};

/** ブログのカテゴリ（lib/blog.ts の BLOG_CATEGORIES）ごとに、記事の横に出すページと、相談の内容 */
const BY_CATEGORY: Record<string, CategoryGuide> = {
  畳の基礎知識: DEFAULT,
  "畳工事・張替え": {
    topic: "omotegae",
    links: [page("/services/tatami-omotegae"), page("/services/tatami-uragaeshi"), page("/services/tatami-shinchou"), page("/compare/omotegae-uragaeshi-shinchou"), PRICE],
  },
  和室リフォーム: {
    topic: "interior",
    links: [page("/interior/house-renovation"), page("/interior/floor"), page("/interior/cross"), page("/services/herinashi-tatami"), PRICE],
  },
  "襖・障子": {
    topic: "fusuma",
    links: [page("/fusuma"), page("/shoji"), page("/shoji/strong-paper"), page("/problems/shoji-tear"), PRICE],
  },
  "賃貸・原状回復": {
    topic: "restoration",
    links: [page("/restoration/rental"), page("/column/rental-tatami-guide-tenant"), page("/business/rental-owner"), page("/business/property-management")],
  },
  "法人・施設向け": {
    topic: "facility",
    links: [page("/business/ryokan"), page("/business/temple-shrine"), page("/business/store"), page("/business/property-management")],
  },
  畳のお手入れ: {
    topic: "omotegae",
    links: [page("/guide/tatami-maintenance"), page("/problems/tatami-mold"), page("/problems/tatami-sasakure"), page("/services/tatami-omotegae"), PRICE],
  },
  "費用・業者選び": {
    topic: "omotegae",
    links: [PRICE, page("/column/tatami-company-selection-guide"), page("/services/tatami"), { label: "ご相談から工事までの流れ", href: "/flow" }],
  },
};

export const categoryGuide = (category: string): CategoryGuide => BY_CATEGORY[category] ?? DEFAULT;
