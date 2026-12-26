import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { GUIDES } from "@/data/guides";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = GUIDES.maintenance;

export const metadata: Metadata = buildMetadata({
  title: `${guide.metaTitle} | ${SITE_NAME}`,
  description: guide.description,
  path: guide.path,
  image: guide.image.src,
});

export default function Page() {
  return (
    <GuidePageTemplate
      guide={guide}
      path={guide.path}
      parents={[{ label: "選び方と基礎知識", href: "/column" }]}
      eyebrow="選び方と基礎知識"
      back={{ label: "選び方と基礎知識の一覧へ", href: "/column" }}
    />
  );
}
