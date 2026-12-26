import type { Metadata } from "next";
import AreaGuidePage from "@/components/templates/AreaGuidePage";
import { areaMetadata, areaPage } from "@/data/area-pages";
import { NEIGHBOURS, NEIGHBOUR_SLUGS } from "@/data/neighbour-areas";

type Props = { params: Promise<{ prefecture: string; citySlug: string }> };

/** 葛飾区の近くの7市区。ほかの市区の古い URL は、都県のページへ転送する（lib/merged-pages.ts） */
export const dynamicParams = false;

export function generateStaticParams() {
  return NEIGHBOUR_SLUGS.map((citySlug) => ({ prefecture: NEIGHBOURS[citySlug].pref, citySlug }));
}

const pathOf = async (params: Props["params"]) => {
  const { prefecture, citySlug } = await params;
  return `/area/${prefecture}/${citySlug}`;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = areaPage(await pathOf(params));
  return page ? areaMetadata(page) : {};
}

export default async function NeighbourPage({ params }: Props) {
  return <AreaGuidePage path={await pathOf(params)} />;
}
