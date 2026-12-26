import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { INTERIOR_GUIDES } from "@/data/service-guides-interior";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = INTERIOR_GUIDES.houseRenovation;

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
      parents={[{ label: "壁紙・床・和室リフォーム", href: "/interior" }]}
      eyebrow="工事と費用"
      back={{ label: "壁紙・床・和室リフォームの一覧へ", href: "/interior" }}
    />
  );
}
