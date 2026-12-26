import type { Metadata } from "next";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";
import { TATAMI_SERVICE_GUIDES } from "@/data/service-guides-tatami";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const guide = TATAMI_SERVICE_GUIDES.uragaeshi;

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
      parents={[{ label: "工事の一覧", href: "/services" }, { label: "畳の張替え", href: "/services/tatami" }]}
      eyebrow="工事と費用"
      back={{ label: "畳の張替えの一覧へ", href: "/services/tatami" }}
    />
  );
}
