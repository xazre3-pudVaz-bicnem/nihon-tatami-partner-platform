import type { MetadataRoute } from "next";
import { unstable_cache } from "next/cache";
import { SITE_URL } from "@/lib/site";
import { GUIDE_PAGES } from "@/data/pages";
import { getAllPosts, getUsedCategories } from "@/lib/blog";
import { BLOB_TAG } from "@/lib/blog-blob";
import { isMerged } from "@/lib/merged-pages";

/** 案内のページと記事のほかのページ（入口・料金など）を、最後にまとめて直した日。直したら、この日付も直す */
const LAST_MODIFIED = "2026-12-26";

/** 案内のページ（data/pages.ts。対応エリアも入っている）と記事のほかに、サイトマップに載せるページ */
const CORE_PAGES = [
  "/",
  "/about",
  "/contact",
  "/price",
  "/flow",
  "/faq",
  "/works",
  "/services",
  "/materials",
  "/interior",
  "/restoration",
  "/business",
  "/problems",
  "/purpose",
  "/column",
  "/blog",
  "/privacy",
];

type Entry = MetadataRoute.Sitemap[number];

const entry = (path: string, lastModified: string = LAST_MODIFIED): Entry => ({ url: `${SITE_URL}${path}`, lastModified });

/**
 * 毎日の記事は Vercel Blob に入る（再デプロイなし）ので、要求ごとに関数で返す（force-dynamic）。中身は Next.js のキャッシュに1時間置き
 * （デプロイごとに別の鍵）、Cron が記事を公開したら revalidateTag(BLOB_TAG) で捨てる → 次の要求から新しい記事が載る。
 * ISR（revalidate）にしない：Vercel の Next.js 16 のビルドは、事前に作った /sitemap.xml をただの静的ファイルにするので、
 * revalidate も revalidateTag も効かず、次のデプロイまで新しい記事が載らない（同じ運営者のほかのサイトの本番で確認）
 */
export const dynamic = "force-dynamic";

const cachedSitemap = unstable_cache(buildSitemap, ["tatami-sitemap-v2", process.env.VERCEL_DEPLOYMENT_ID ?? "local"], {
  tags: [BLOB_TAG],
  revalidate: 3600,
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return cachedSitemap();
}

async function buildSitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, categories] = await Promise.all([getAllPosts(), getUsedCategories()]);
  const entries: Entry[] = [
    ...CORE_PAGES.map((path) => entry(path)),
    ...GUIDE_PAGES.map((page) => entry(page.path, page.updatedAt)),
    ...categories.map((c) => entry(`/blog/category/${c.slug}`)),
    ...posts.map((p) => entry(`/blog/${p.slug}`, /^\d{4}-\d{2}-\d{2}/.test(p.date) ? p.date.slice(0, 10) : LAST_MODIFIED)),
  ];
  // 転送するページを検索エンジンに出さない。同じ URL は1回だけ
  const seen = new Set<string>();
  return entries.filter(({ url }) => {
    const path = url.slice(SITE_URL.length) || "/";
    if (isMerged(path) || seen.has(path)) return false;
    seen.add(path);
    return true;
  });
}
