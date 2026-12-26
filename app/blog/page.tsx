import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { SITE_NAME } from "@/lib/site";
import { getAllPosts } from "@/lib/blog";
import CategoryNav from "@/components/blog/CategoryNav";
import PostList from "@/components/blog/PostList";
import { GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import CTASection from "@/components/ui/CTASection";

export const metadata: Metadata = buildMetadata({
  title: `畳と和室のブログ｜手入れ・張替え・部屋づくり | ${SITE_NAME}`,
  description:
    "和室の大掃除の順番、窓の結露と畳、襖の引き手、畳の部屋の家具の置き方など、畳と和室の困りごとを1つずつ取り上げます。葛飾区の畳屋が、毎日1本ずつ記事を足しています。",
  path: "/blog",
});

// 毎日の自動投稿（Vercel Blob）をデプロイなしで出す（公開したときは app/api/cron/daily-post がすぐ描き直す）
export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getAllPosts();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(posts.map((p) => ({ href: `/blog/${p.slug}`, title: p.title })))) }}
      />
      <GuideIndexHero crumb="ブログ" title="畳と和室のブログ">
        手入れのしかた、季節ごとの困りごと、部屋の使い方など、暮らしの中の小さな疑問を1つずつ取り上げます。費用や工事の内容は、料金表と工事のページにまとめています。
      </GuideIndexHero>

      <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <CategoryNav />
        <PostList posts={posts} showCategory />
        <GuideIndexLinks
          id="blog-more"
          heading="困っていることが決まっているとき"
          links={[
            { href: "/problems", label: "カビ・ダニ・ささくれ・沈みなど、症状から探す" },
            { href: "/column", label: "畳・襖・障子の、選び方と基礎知識" },
            { href: "/price", label: "料金表と、枚数を入れた計算" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
