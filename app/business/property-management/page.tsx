import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { BUSINESS_GUIDES } from "@/data/business-guides";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = BUSINESS_GUIDES.propertyManagement;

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
      parents={[{ label: "会社・施設・貸主の方へ", href: "/business" }]}
      eyebrow="会社・施設・貸主の方へ"
      back={{ label: "会社・施設・貸主の方への案内へ", href: "/business" }}
    />
  );
}
