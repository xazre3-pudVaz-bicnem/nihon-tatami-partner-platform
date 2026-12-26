import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { GUIDES } from "@/data/guides";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = GUIDES.igusa;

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
      parents={[{ label: "畳表の材料", href: "/materials" }]}
      eyebrow="畳表の材料"
      back={{ label: "畳表の材料の一覧へ", href: "/materials" }}
    />
  );
}
