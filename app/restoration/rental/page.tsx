import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { RESTORATION_GUIDES } from "@/data/service-guides-restoration";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = RESTORATION_GUIDES.rental;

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
      parents={[{ label: "原状回復", href: "/restoration" }]}
      eyebrow="工事と費用"
      back={{ label: "原状回復の案内へ", href: "/restoration" }}
    />
  );
}
