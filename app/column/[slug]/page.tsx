import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { COLUMNS, getColumn } from "@/data/column";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return COLUMNS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = getColumn(slug);
  if (!c) return { title: { absolute: `ページが見つかりません | ${SITE_NAME}` } };
  return buildMetadata({
    title: `${c.metaTitle} | ${SITE_NAME}`,
    description: c.description,
    path: `/column/${slug}`,
    image: c.image.src,
  });
}

export default async function ColumnArticlePage({ params }: Props) {
  const { slug } = await params;
  const c = getColumn(slug);
  if (!c) notFound();
  return (
    <GuidePageTemplate
      guide={c}
      path={`/column/${slug}`}
      parents={[{ label: "選び方と基礎知識", href: "/column" }]}
      eyebrow="選び方と基礎知識"
      back={{ label: "選び方と基礎知識の一覧へ", href: "/column" }}
    />
  );
}
