import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { BLOB_TAG, POSTS_PREFIX, dateFromPath, isBlobConfigured, mapLimit, slugFromPath, vercelBlobOps, type BlobEntry } from "./blog-blob";
import { isMerged } from "./merged-pages";

// ─────────────────────────────────────────────────────────────
// ブログの記事の読み出し口（一覧・カテゴリ・記事・トップの新着・sitemap.xml はここだけを使う）。
//   - content/blog（Git）…… 2026-10-15 までの記事
//   - Vercel Blob ………… 2026-12-26 からの毎日の自動投稿（lib/daily-post.ts が書く。置き方は lib/blog-blob.ts）
// 同じ slug は content/blog を優先する（Blob の記事を content/blog に移したときに二重にならないように）。
// Blob につないでいない所（手元）では Git の記事だけ、Blob を読めないとき（障害）も Git の記事だけで表示する。
// 仕組みと手入れのしかたは docs/BLOG.md。
// ─────────────────────────────────────────────────────────────

/** フォルダは定数のまま読む（引数にすると、Turbopack が「Dynamic filesystem access」としてプロジェクト全体を関数に同梱する） */
const POSTS_DIR = path.join(process.cwd(), "content/blog");

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  category: string; // 日本語カテゴリ名
  tags: string[];
  content: string; // Markdown本文
};

// カテゴリ（日本語名 ⇄ URL用スラグ）。足したら lib/daily-post.ts の CATEGORIES も合わせる
export const BLOG_CATEGORIES = [
  { slug: "tatami-basics", name: "畳の基礎知識" },
  { slug: "tatami-koji", name: "畳工事・張替え" },
  { slug: "washitsu-reform", name: "和室リフォーム" },
  { slug: "fusuma-shoji", name: "襖・障子" },
  { slug: "chintai-genjo", name: "賃貸・原状回復" },
  { slug: "houjin-shisetsu", name: "法人・施設向け" },
  { slug: "oteire-care", name: "畳のお手入れ" },
  { slug: "hiyou-gyousha", name: "費用・業者選び" },
] as const;

export function categoryNameToSlug(name: string): string {
  const found = BLOG_CATEGORIES.find((c) => c.name === name);
  return found ? found.slug : "tatami-basics";
}

export function categorySlugToName(slug: string): string | undefined {
  return BLOG_CATEGORIES.find((c) => c.slug === slug)?.name;
}

function normalizeTags(input: unknown): string[] {
  if (Array.isArray(input)) return input.map((t) => String(t).trim()).filter(Boolean);
  if (typeof input === "string") return input.split(",").map((t) => t.trim()).filter(Boolean);
  return [];
}

function toDateString(input: unknown): string {
  if (!input) return "";
  if (input instanceof Date) return input.toISOString().slice(0, 10);
  // gray-matterがYAMLの日付をDate化することがあるため文字列化して先頭10文字
  return String(input).slice(0, 10);
}

/**
 * 記事のファイル（前付けつき Markdown）を読む。content/blog の記事と Vercel Blob の記事で同じ読み方。
 * fileSlug・fileDate は、前付けに slug・date が無いときの代わり（ファイル名から）
 */
export function parsePostFile(raw: string, fileSlug: string, fileDate = ""): BlogPost {
  const { data, content } = matter(raw);
  return {
    slug: String(data.slug || fileSlug).trim(),
    title: String(data.title || "").trim(),
    description: String(data.description || "").trim(),
    date: toDateString(data.date) || fileDate,
    category: String(data.category || "畳の基礎知識").trim(),
    tags: normalizeTags(data.tags),
    content: content.trim(),
  };
}

/** content/blog の記事（毎日の自動投稿の重複チェックでも使う）。題名か slug の無いファイルは数えない */
export function readLocalPosts(): BlogPost[] {
  let files: string[];
  try {
    files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  return files
    .map((file) =>
      parsePostFile(
        fs.readFileSync(path.join(POSTS_DIR, file), "utf8"),
        file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, ""),
        file.match(/^(\d{4}-\d{2}-\d{2})/)?.[1] ?? "",
      ),
    )
    .filter((p) => p.title && p.slug);
}

// ─── Vercel Blob の記事 ───────────────────────────────────────

/** Blob の記事と、全部読めたか（ok: false は、一覧か、どれかの記事を読めなかった） */
export type BlobPosts = { posts: BlogPost[]; ok: boolean };

/** 一覧の記事を読む。読めない記事・形の崩れた記事は、その1本だけ外して記録に残す（一覧全体は止めない） */
export async function readBlobPosts(entries: BlobEntry[], read: (e: BlobEntry) => Promise<string | null>): Promise<BlobPosts> {
  let ok = true;
  const files = entries.filter((e) => e.pathname.startsWith(POSTS_PREFIX) && e.pathname.endsWith(".md"));
  const posts = await mapLimit(files, 8, async (e): Promise<BlogPost | null> => {
    let raw: string | null;
    try {
      raw = await read(e);
    } catch (err) {
      ok = false;
      console.error(`[blog] Blob の記事を読めませんでした（${e.pathname}）`, err);
      return null;
    }
    if (raw === null) return null; // 一覧と読み出しの間に消された
    try {
      const post = parsePostFile(raw, slugFromPath(e.pathname), dateFromPath(e.pathname));
      return post.title && post.slug ? post : null;
    } catch (err) {
      console.error(`[blog] Blob の記事の形が崩れています（${e.pathname}）`, err);
      return null;
    }
  });
  return { posts: posts.filter((p) => p !== null), ok };
}

/**
 * Next.js のキャッシュで包む：
 * - 一覧（list）はタグ BLOB_TAG・1時間。Cron が公開したら revalidateTag(BLOB_TAG) ですぐ捨てる（app/api/cron/daily-post）
 * - 本文は pathname と ETag を鍵に持ちつづける（記事は上書きしない。変われば ETag が変わる＝別の鍵）
 */
const cachedBlobList = unstable_cache(async (): Promise<BlobEntry[]> => vercelBlobOps().list(POSTS_PREFIX), ["tatami-blob-list-v1"], {
  tags: [BLOB_TAG],
  revalidate: 3600,
});
const cachedBlobText = unstable_cache(async (pathname: string, etag: string): Promise<string> => {
  void etag; // 鍵にだけ使う
  const raw = await vercelBlobOps().read(pathname);
  if (raw === null) throw new BlobGoneError(pathname); // 「無い」をキャッシュに持ちつづけない
  return raw;
}, ["tatami-blob-text-v1"]);
/** 一覧にはあるが、中身がもう無い記事（消した直後。1時間以内に一覧からも消える） */
class BlobGoneError extends Error {}
const readCached = (e: BlobEntry): Promise<string | null> =>
  cachedBlobText(e.pathname, e.etag).catch((err) => {
    if (err instanceof BlobGoneError) return null;
    throw err;
  });
const shortCache = unstable_cache(async () => true, ["tatami-blob-retry-v1"], { revalidate: 60 });
/** Blob を読めなかったページを、1分で描き直させる（ページの描き直しの間隔は、使ったキャッシュのいちばん短い時間になる） */
const retrySoon = () => shortCache().catch(() => true);

async function blobPosts(): Promise<BlobPosts> {
  if (!isBlobConfigured()) return { posts: [], ok: true };
  try {
    const r = await readBlobPosts(await cachedBlobList(), readCached);
    if (!r.ok) await retrySoon();
    return r;
  } catch (e) {
    // Blob を読めない（障害・トークンの誤り）：Git の記事だけで表示し、1分で描き直す
    console.error("[blog] Vercel Blob の記事を読めませんでした（content/blog の記事だけで表示します）", e);
    await retrySoon();
    return { posts: [], ok: false };
  }
}

/** Git の記事に Blob の記事を足し、日付の新しい順に並べる（同じ slug は Git を優先。同じ日は Git が先） */
export function mergePosts(git: BlogPost[], blob: BlogPost[]): BlogPost[] {
  const seen = new Set(git.map((p) => p.slug));
  const extra = blob.filter((p) => !seen.has(p.slug) && Boolean(seen.add(p.slug)));
  return [...git, ...extra].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** 1回の描画の中では1回だけ読む（react の cache） */
const load = cache(async (): Promise<BlobPosts> => {
  const git = readLocalPosts();
  if (git.length === 0 && isBlobConfigured()) {
    // content/blog が関数に同梱されていない（next.config.ts の outputFileTracingIncludes）。
    // 「これまでの記事が消えた一覧」を作らないように例外にする（ISR が前のページを出しつづける）
    throw new Error("content/blog の記事を読めませんでした");
  }
  const { posts, ok } = await blobPosts();
  return { posts: published(mergePosts(git, posts)), ok };
});

/** ほかのページにまとめた記事（lib/merged-pages.ts。URL は残した側へ転送する）を除いた、いま出している記事 */
export const published = (posts: BlogPost[]): BlogPost[] => posts.filter((p) => !isMerged(`/blog/${p.slug}`));

// ─── ページから使う関数 ───────────────────────────────────────

/** 全記事を日付降順で返す */
export async function getAllPosts(): Promise<BlogPost[]> {
  return (await load()).posts;
}

/**
 * 1本の記事。無ければ null。
 * Blob を読めなかったときに見つからない slug は、「無い」と決めずに例外にする：実行時は、ISR が前に作ったページを出しつづける
 * （null を返すと、公開済みの記事が 404 として残る）
 */
export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const { posts, ok } = await load();
  const post = posts.find((p) => p.slug === slug);
  if (post) return post;
  if (!ok) throw new Error(`Vercel Blob の記事を読めないため、/blog/${slug} があるかを確かめられません`);
  return null;
}

export async function getAllSlugs(): Promise<string[]> {
  return (await getAllPosts()).map((p) => p.slug);
}

export async function getPostsByCategory(name: string): Promise<BlogPost[]> {
  return (await getAllPosts()).filter((p) => p.category === name);
}

/** 使用中のカテゴリを記事数付きで返す（記事0のカテゴリは含めない） */
export async function getUsedCategories(): Promise<{ slug: string; name: string; count: number }[]> {
  const posts = await getAllPosts();
  return BLOG_CATEGORIES.map((c) => ({
    slug: c.slug,
    name: c.name,
    count: posts.filter((p) => p.category === c.name).length,
  })).filter((c) => c.count > 0);
}

export async function getRelatedPosts(post: BlogPost, limit = 3): Promise<BlogPost[]> {
  const all = (await getAllPosts()).filter((p) => p.slug !== post.slug);
  // 同カテゴリ優先 → 残りを新着で補完
  const sameCat = all.filter((p) => p.category === post.category);
  const rest = all.filter((p) => p.category !== post.category);
  return [...sameCat, ...rest].slice(0, limit);
}

export function formatDate(date: string): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" });
}
