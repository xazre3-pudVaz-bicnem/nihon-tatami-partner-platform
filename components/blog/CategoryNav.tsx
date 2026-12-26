import Link from "next/link";
import { getUsedCategories } from "@/lib/blog";

/** 記事のあるカテゴリの並び。current を渡すと「すべて」を先頭に付ける */
export default async function CategoryNav({ current }: { current?: string }) {
  const categories = await getUsedCategories();
  if (categories.length === 0) return null;
  const base = "inline-flex min-h-10 items-center border px-4 text-sm transition-colors";
  const off = "border-border bg-white text-sumi/80 hover:border-kincya hover:text-kincya-ink";
  return (
    <nav aria-label="記事のカテゴリ">
      <ul className="flex flex-wrap gap-2">
        {current && (
          <li>
            <Link href="/blog" className={`${base} ${off}`}>
              すべて
            </Link>
          </li>
        )}
        {categories.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/blog/category/${c.slug}`}
              aria-current={c.slug === current ? "page" : undefined}
              className={`${base} ${c.slug === current ? "border-sumi bg-sumi text-white" : off}`}
            >
              {c.name}
              <span className="ml-1.5 tabular-nums opacity-70">{c.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
