import Link from "next/link";
import { formatDate, type BlogPost } from "@/lib/blog";
import Phrase from "@/components/ui/Phrase";

/** 記事の一覧（ブログの一覧・カテゴリ） */
export default function PostList({ posts, showCategory = false }: { posts: BlogPost[]; showCategory?: boolean }) {
  if (posts.length === 0) return <p className="py-12 text-[15px] leading-relaxed text-sumi/75">このカテゴリの記事は、これから公開します。</p>;
  return (
    <ul className="divide-y divide-border border-y border-border">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[150px_1fr]">
            <span className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-sumi/65 md:flex-col">
              <time dateTime={post.date}>{formatDate(post.date)}</time>
              {showCategory && <span className="text-matcha">{post.category}</span>}
            </span>
            <span className="min-w-0">
              <span className="block text-lg leading-relaxed text-sumi transition-colors group-hover:text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
                <Phrase>{post.title}</Phrase>
              </span>
              <span className="mt-1.5 block text-sm leading-[1.85] text-sumi/75">{post.description}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
