import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { keepAmounts } from "@/components/ui/amounts";
import Phrase from "@/components/ui/Phrase";
import type { GuideLink } from "@/lib/guide";

/** 案内のページの一覧（お悩み・目的・コラム・畳表の材料）で使う部品 */
export type GuideIndexItem = { href: string; title: string; summary: string; image?: string; /** 費用の目安など、短い1行 */ note?: string };

export function GuideIndexHero({ crumb, title, children }: { crumb: string; title: string; children: ReactNode }) {
  const texts = [children].flat();
  const lead = texts.every((t) => typeof t === "string") ? keepAmounts(texts.join("")) : children;
  return (
    <section className="relative overflow-hidden bg-sumi py-10 sm:py-14">
      <div className="tatami-pattern absolute inset-0 opacity-20" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: crumb }]} />
        <h1 className="mt-2 text-[1.7rem] leading-snug text-white sm:text-4xl sm:leading-snug">
          <Phrase>{title}</Phrase>
        </h1>
        <p className="mt-4 max-w-2xl text-[15px] leading-[1.9] text-white/75">{lead}</p>
      </div>
    </section>
  );
}

export function GuideIndexGroup({ id, heading, items }: { id: string; heading: string; items: GuideIndexItem[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-4 scroll-mt-28 border-l-2 border-kincya pl-4 text-xl text-sumi sm:text-2xl">
        <Phrase>{heading}</Phrase>
      </h2>
      <ul className="grid border-t border-border sm:grid-cols-2 sm:gap-x-10">
        {items.map((item) => (
          <li key={item.href} className="border-b border-border">
            <Link href={item.href} className="group flex items-start gap-4 py-4">
              {item.image && (
                <span className="relative mt-1 h-[66px] w-[88px] shrink-0 overflow-hidden bg-kiji sm:h-[78px] sm:w-[104px]">
                  <Image src={item.image} alt="" fill sizes="104px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-base leading-relaxed text-sumi transition-colors group-hover:text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
                  <Phrase>{item.title}</Phrase>
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-sumi/70">{item.summary}</span>
                {item.note && <span className="mt-1 block text-sm tabular-nums text-kincya-ink">{item.note}</span>}
              </span>
              <span aria-hidden="true" className="mt-1 shrink-0 text-sm text-kincya-ink transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 一覧の後に置く、ほかの案内への入口 */
export function GuideIndexLinks({ id, heading, links }: { id: string; heading: string; links: GuideLink[] }) {
  return (
    <section aria-labelledby={id} className="border border-kincya/35 bg-kiji/60 px-5 py-6 sm:px-7">
      <h2 id={id} className="text-lg text-sumi">
        <Phrase>{heading}</Phrase>
      </h2>
      <ul className="mt-3 space-y-2.5 text-[15px] leading-relaxed">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              <Phrase>{l.label}</Phrase>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
