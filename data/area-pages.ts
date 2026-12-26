import type { Metadata } from "next";
import type { Guide, GuideLink } from "@/lib/guide";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { TOWN_GUIDES, WARD_GUIDE, townPath } from "@/data/katsushika-areas";
import { TOWN_SLUGS } from "@/data/katsushika-facts";
import { KATSUSHIKA_GUIDE_LIST, katsushikaGuidePath } from "@/data/katsushika-guides";
import { KATSUSHIKA_SERVICE_LIST } from "@/data/katsushika-services";
import { AREA_GUIDE, NEIGHBOURS, NEIGHBOUR_GUIDES, NEIGHBOUR_SLUGS, PREFECTURE_GUIDES, PREFECTURE_NAMES, PREFECTURE_SLUGS, neighbourPath, prefecturePath } from "@/data/neighbour-areas";

/**
 * 対応エリア（/area から下）のページの一覧。ページのファイル（app/area/**）は、ここから URL で引いて表示する。
 *
 * 市区の名前だけを替えたページは作らない（2026-12-26 まで約2,000ページあり、どれも文がほとんど同じだった。古い URL は lib/merged-pages.ts で転送）。
 * 足すのは、その町・市区にしか当てはまらない内容（捨て方の手数料、団地、窓口など）を、公式の資料で確かめて書けるときだけ。
 */
export type AreaPage = { path: string; guide: Guide; parents: GuideLink[]; eyebrow: string; back: GuideLink };

const AREA: GuideLink = { label: "対応エリア", href: "/area" };
const WARD: GuideLink = { label: "葛飾区の畳・襖・障子", href: "/area/katsushika" };
const TO_AREA: GuideLink = { label: "対応エリアと、畳の捨て方のくらべ方へ", href: "/area" };
const TO_WARD: GuideLink = { label: "葛飾区の畳屋・伺う町と料金へ", href: "/area/katsushika" };

const inWard = (path: string, guide: Guide, eyebrow: string): AreaPage => ({ path, guide, parents: [WARD], eyebrow, back: TO_WARD });

export const AREA_PAGES: AreaPage[] = [
  { path: "/area", guide: AREA_GUIDE, parents: [], eyebrow: "伺う地域", back: { label: "トップページへ", href: "/" } },
  { path: "/area/katsushika", guide: WARD_GUIDE, parents: [AREA], eyebrow: "東京都葛飾区", back: TO_AREA },
  ...TOWN_SLUGS.map((slug) => inWard(townPath(slug), TOWN_GUIDES[slug], "葛飾区の町")),
  ...KATSUSHIKA_SERVICE_LIST.map((guide) => inWard(guide.path, guide, "葛飾区の工事と費用")),
  ...KATSUSHIKA_GUIDE_LIST.map((guide) => inWard(katsushikaGuidePath(guide), guide, "葛飾区の費用・制度・手続き")),
  ...PREFECTURE_SLUGS.map((slug) => ({ path: prefecturePath(slug), guide: PREFECTURE_GUIDES[slug], parents: [AREA], eyebrow: "葛飾区の近く", back: TO_AREA })),
  ...NEIGHBOUR_SLUGS.map((slug) => {
    const { pref } = NEIGHBOURS[slug];
    return { path: neighbourPath(slug), guide: NEIGHBOUR_GUIDES[slug], parents: [AREA, { label: PREFECTURE_NAMES[pref], href: prefecturePath(pref) }], eyebrow: "葛飾区の近く", back: TO_AREA };
  }),
];

export const areaPage = (path: string): AreaPage | undefined => AREA_PAGES.find((page) => page.path === path);

/** 決まった階層のページの、最後の名前（generateStaticParams に使う）。例：areaSlugs("/area/katsushika") → kameari, tatami-omotegae … */
export const areaSlugs = (parent: string): string[] =>
  AREA_PAGES.filter(({ path }) => path.startsWith(`${parent}/`) && !path.slice(parent.length + 1).includes("/")).map(({ path }) => path.slice(parent.length + 1));

export const areaMetadata = ({ path, guide }: AreaPage): Metadata =>
  buildMetadata({ title: `${guide.metaTitle} | ${SITE_NAME}`, description: guide.description, path, image: guide.image.src });
