import type { Metadata } from "next";
import AreaGuidePage from "@/components/templates/AreaGuidePage";
import { areaMetadata, areaPage, areaSlugs } from "@/data/area-pages";

const PARENT = "/area/katsushika";

type Props = { params: Promise<{ slug: string }> };

/** 町（kameari など）・工事（tatami-omotegae など）・費用と制度（guide-tatami-price など）のページ */
export const dynamicParams = false;

export function generateStaticParams() {
  return areaSlugs(PARENT).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = areaPage(`${PARENT}/${(await params).slug}`);
  return page ? areaMetadata(page) : {};
}

export default async function KatsushikaGuidePage({ params }: Props) {
  return <AreaGuidePage path={`${PARENT}/${(await params).slug}`} />;
}
