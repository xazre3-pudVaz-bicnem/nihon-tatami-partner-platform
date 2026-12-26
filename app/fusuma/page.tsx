import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { SERVICE_GUIDES } from "@/data/service-guides";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = SERVICE_GUIDES.fusuma;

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
      parents={[{ label: "襖・障子・網戸", href: "/services/fusuma-shoji-amido" }]}
      eyebrow="工事と費用"
      back={{ label: "襖・障子・網戸の張替えへ", href: "/services/fusuma-shoji-amido" }}
    />
  );
}
