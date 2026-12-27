import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getPostBySlug, getAllSlugs, getRelatedPosts, categoryNameToSlug, formatDate } from "@/lib/blog";
import { OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";
import { categoryGuide } from "@/data/blog-links";
import PostBody from "@/components/blog/PostBody";
import { GuideContact } from "@/components/guide/GuideParts";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CTASection from "@/components/ui/CTASection";
import Phrase from "@/components/ui/Phrase";

type Props = { params: Promise<{ slug: string }> };

// 毎日の自動投稿（Vercel Blob）をデプロイなしで出す。ビルドのあとに増えた記事は、最初に開かれたときに作る
export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getAllSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: { absolute: `記事が見つかりません | ${SITE_NAME}` } };

  const url = `${SITE_URL}/blog/${slug}`;
  return {
    title: { absolute: `${post.title} | ${SITE_NAME}` },
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.date,
      siteName: SITE_NAME,
      locale: "ja_JP",
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [OG_IMAGE] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post, 4);
  const guide = categoryGuide(post.category);
  const organization = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL };

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${SITE_URL}/blog/${slug}#article`,
    headline: post.title,
    description: post.description,
    url: `${SITE_URL}/blog/${slug}`,
    mainEntityOfPage: `${SITE_URL}/blog/${slug}`,
    datePublished: post.date,
    dateModified: post.date,
    image: OG_IMAGE.startsWith("http") ? OG_IMAGE : `${SITE_URL}${OG_IMAGE}`,
    inLanguage: "ja",
    keywords: post.tags.join(", "),
    articleSection: post.category,
    author: organization,
    publisher: organization,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />

      <section className="relative overflow-hidden bg-sumi py-10 sm:py-14">
        <div className="tatami-pattern absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "ブログ", href: "/blog" }, { label: post.title }]} />
          <p className="mb-3 mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link href={`/blog/category/${categoryNameToSlug(post.category)}`} className="text-kincya-ink underline decoration-kincya/40 underline-offset-4 hover:text-white">
              {post.category}
            </Link>
            <time dateTime={post.date} className="text-white/65">
              {formatDate(post.date)}
            </time>
          </p>
          <h1 className="max-w-4xl text-2xl leading-snug text-white sm:text-[2.1rem] sm:leading-snug">
            <Phrase>{post.title}</Phrase>
          </h1>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-8">
        <article className="min-w-0 space-y-12">
          <PostBody markdown={post.content} />
          <GuideContact topic={guide.topic} />
          <p className="border-t border-border pt-6">
            <Link href="/blog" className="text-sm text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              ブログの一覧
            </Link>
          </p>
        </article>

        <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <AsideList title="工事と費用のページ" links={guide.links} />
          <AsideList title="ほかの記事" links={related.map((r) => ({ label: r.title, href: `/blog/${r.slug}` }))} />
        </aside>
      </div>

      <CTASection />
    </>
  );
}

function AsideList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h2 className="border-b border-sumi/25 pb-2 text-base text-sumi">{title}</h2>
      <ul className="divide-y divide-border">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block py-3 text-sm leading-relaxed text-sumi/85 transition-colors hover:text-kincya-ink">
              <Phrase>{link.label}</Phrase>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
