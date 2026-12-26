import { notFound } from "next/navigation";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { areaPage } from "@/data/area-pages";

/** 対応エリアのページ（data/area-pages.ts）を、URL で引いて表示する */
export default function AreaGuidePage({ path }: { path: string }) {
  const page = areaPage(path);
  if (!page) notFound();
  return <GuidePageTemplate {...page} />;
}
