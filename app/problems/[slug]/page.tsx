import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { PROBLEMS, getProblem } from "@/data/problems";
import GuidePageTemplate from "@/components/templates/GuidePageTemplate";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) return { title: { absolute: `お悩みが見つかりません | ${SITE_NAME}` } };
  return buildMetadata({
    title: `${p.metaTitle} | ${SITE_NAME}`,
    description: p.description,
    path: `/problems/${slug}`,
    image: p.image.src,
  });
}

export default async function ProblemPage({ params }: Props) {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) notFound();
  return (
    <GuidePageTemplate
      guide={p}
      path={`/problems/${slug}`}
      parents={[{ label: "畳・襖・床のお悩み", href: "/problems" }]}
      eyebrow="お悩みと直し方"
      back={{ label: "お悩みの一覧へ", href: "/problems" }}
    />
  );
}
