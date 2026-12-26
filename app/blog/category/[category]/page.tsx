import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { categoryGuide } from "@/data/blog-links";
import { categorySlugToName, getPostsByCategory, getUsedCategories } from "@/lib/blog";
import CategoryNav from "@/components/blog/CategoryNav";
import PostList from "@/components/blog/PostList";
import { GuideIndexLinks } from "@/components/guide/GuideIndex";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Phrase from "@/components/ui/Phrase";
import CTASection from "@/components/ui/CTASection";

type Props = { params: Promise<{ category: string }> };

// 毎日の自動投稿（Vercel Blob）をデプロイなしで出す
export const revalidate = 3600;

export async function generateStaticParams() {
  // 記事が存在するカテゴリのみ静的生成（あとから記事が入ったカテゴリは、最初に開かれたときに作る）
  return (await getUsedCategories()).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const name = categorySlugToName(category);
  if (!name) return { title: { absolute: `カテゴリが見つかりません | ${SITE_NAME}` } };
  const posts = await getPostsByCategory(name);
  return {
    ...buildMetadata({
      title: `${name}の記事一覧｜畳と和室のブログ | ${SITE_NAME}`,
      description: `「${name}」の記事の一覧です。${posts
        .slice(0, 2)
        .map((p) => `「${p.title.split("｜")[0]}」`)
        .join("")}${posts.length > 0 ? "など、" : ""}畳と和室の困りごとを1つずつ取り上げます。`,
      path: `/blog/category/${category}`,
    }),
    // 記事がまだ無いカテゴリは、検索に出さない（記事が入れば外れる）
    ...(posts.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  const name = categorySlugToName(category);
  if (!name) notFound();
  const posts = await getPostsByCategory(name);

  return (
    <>
      <section className="relative overflow-hidden bg-sumi py-10 sm:py-14">
        <div className="tatami-pattern absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "ブログ", href: "/blog" }, { label: name }]} />
          <h1 className="mt-2 text-[1.7rem] leading-snug text-white sm:text-4xl sm:leading-snug">
            <Phrase>{name}の記事</Phrase>
          </h1>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <CategoryNav current={category} />
        <PostList posts={posts} />
        <GuideIndexLinks id="category-guide" heading="工事と費用のページ" links={categoryGuide(name).links} />
      </div>

      <CTASection />
    </>
  );
}
