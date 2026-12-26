import Link from "next/link";
import Image from "next/image";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import Phrase from "@/components/ui/Phrase";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { HomeRead } from "@/data/home";
import type { BlogPost } from "@/lib/blog";

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return y && m && d ? `${y}年${m}月${d}日` : iso;
};

/** 頼む前に読まれる案内（左）と、毎日の記事の新着（右） */
export default function KnowledgeSection({ reads, posts }: { reads: HomeRead[]; posts: BlogPost[] }) {
  return (
    <section className="relative bg-shiro py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="mb-8 flex items-end justify-between gap-6">
              <SectionHeading en="Read First" title={["頼む前に読む"]} titleClassName="text-2xl sm:text-3xl" />
              <Link href="/column" className="link-draw shrink-0 pb-0.5 text-sm text-ai">
                すべて見る →
              </Link>
            </div>
            <ul className="border-t border-border">
              {reads.map((item) => (
                <li key={item.href} className="border-b border-border">
                  <ScrollReveal>
                    <Link href={item.href} className="group flex items-start gap-4 py-5">
                      <span className="relative mt-1 h-[72px] w-24 shrink-0 overflow-hidden bg-kiji sm:h-[84px] sm:w-28">
                        <Image src={item.image} alt="" fill className="object-cover transition-transform duration-700 group-hover:scale-105" sizes="112px" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className="block text-base leading-relaxed text-sumi transition-colors duration-300 group-hover:text-ai"
                          style={{ fontFamily: "var(--font-serif)" }}
                        >
                          <Phrase>{item.title}</Phrase>
                        </span>
                        <span className="mt-1 block text-sm leading-relaxed text-sumi/75">{item.summary}</span>
                      </span>
                    </Link>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-8 flex items-end justify-between gap-6">
              <SectionHeading en="Blog" title={["ブログの新着"]} titleClassName="text-2xl sm:text-3xl" />
              <Link href="/blog" className="link-draw shrink-0 pb-0.5 text-sm text-ai">
                すべて見る →
              </Link>
            </div>
            <ul className="border-t border-border">
              {posts.map((post) => (
                <li key={post.slug} className="border-b border-border">
                  <ScrollReveal>
                    <Link href={`/blog/${post.slug}`} className="group block py-5">
                      <time dateTime={post.date} className="text-sm text-sumi/65">
                        {formatDate(post.date)}
                      </time>
                      <span
                        className="mt-1 block text-base leading-relaxed text-sumi transition-colors duration-300 group-hover:text-ai"
                        style={{ fontFamily: "var(--font-serif)" }}
                      >
                        <Phrase>{post.title}</Phrase>
                      </span>
                    </Link>
                  </ScrollReveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
