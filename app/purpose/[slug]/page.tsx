import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { PURPOSE_PAGES, getPurpose } from "@/data/purpose";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PURPOSE_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getPurpose(slug);
  if (!p) return { title: { absolute: `ページが見つかりません | ${SITE_NAME}` } };
  return buildMetadata({
    title: `${p.metaTitle} | ${SITE_NAME}`,
    description: p.description,
    path: `/purpose/${slug}`,
    image: p.image.src,
  });
}

export default async function PurposePage({ params }: Props) {
  const { slug } = await params;
  const p = getPurpose(slug);
  if (!p) notFound();
  return (
    <GuidePageTemplate
      guide={p}
      path={`/purpose/${slug}`}
      parents={[{ label: "目的から探す", href: "/purpose" }]}
      eyebrow="目的から選ぶ工事"
      back={{ label: "目的から探すへ", href: "/purpose" }}
    />
  );
}
