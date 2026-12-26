import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Phrase from "@/components/ui/Phrase";
import { SITE_ORIGIN } from "@/lib/daily-post-check";
import { resolveMerged } from "@/lib/merged-pages";

/** サイトの中へのリンクなら /path（ほかのページにまとめた URL は、残した側）。外へのリンクなら null */
function localHref(href: string): string | null {
  const rest = href === SITE_ORIGIN ? "/" : href.startsWith(`${SITE_ORIGIN}/`) ? href.slice(SITE_ORIGIN.length) : href;
  return rest.startsWith("/") && !rest.startsWith("//") ? resolveMerged(rest) : null;
}

/**
 * ブログの記事の本文。記事は公開したあとに直さない（Vercel Blob）ので、リンクは出すときに、いまの URL に直す。
 * 本文中の H1（# 見出し）は H2 にして、ページの H1 を記事の題名の1つにする
 */
export default function PostBody({ markdown }: { markdown: string }) {
  return (
    <div className="prose-tatami">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h2>
              <Phrase>{children}</Phrase>
            </h2>
          ),
          h2: ({ children }) => (
            <h2>
              <Phrase>{children}</Phrase>
            </h2>
          ),
          h3: ({ children }) => (
            <h3>
              <Phrase>{children}</Phrase>
            </h3>
          ),
          a: ({ href = "", children }) => {
            const local = localHref(href);
            return local ? (
              <Link href={local}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="table-scroll">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
