import type { Metadata } from "next";
import AreaGuidePage from "@/components/templates/AreaGuidePage";
import { areaMetadata, areaPage } from "@/data/area-pages";
import { PREFECTURE_SLUGS } from "@/data/neighbour-areas";

type Props = { params: Promise<{ prefecture: string }> };

/** 東京都・千葉県・埼玉県。ほかの県の古い URL は、/area へ転送する（lib/merged-pages.ts） */
export const dynamicParams = false;

export function generateStaticParams() {
  return PREFECTURE_SLUGS.map((prefecture) => ({ prefecture }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = areaPage(`/area/${(await params).prefecture}`);
  return page ? areaMetadata(page) : {};
}

export default async function PrefecturePage({ params }: Props) {
  return <AreaGuidePage path={`/area/${(await params).prefecture}`} />;
}
