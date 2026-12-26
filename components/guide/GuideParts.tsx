import type { ReactNode } from "react";
import Link from "next/link";
import RichText from "@/components/guide/RichText";
import GuideTable from "@/components/guide/GuideTable";
import Phrase from "@/components/ui/Phrase";
import { contactHref, PHOTO_LIMITS, type ContactTopicId } from "@/lib/contact-fields";
import { priceLines, type GuidePrice, type GuideSection, type GuideSource } from "@/lib/guide";

const P = "text-[15px] leading-[1.95] text-sumi/85 sm:text-base sm:leading-[1.95]";

export function GuideHeading({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-5 scroll-mt-28 border-l-2 border-kincya pl-4 text-xl leading-snug text-sumi sm:text-2xl">
      <Phrase>{children}</Phrase>
    </h2>
  );
}

/** 先に答え。読む人が、最初の画面で答えにたどり着けるように、本文より前に置く */
export function GuideAnswer({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="border border-kincya/35 bg-kiji/60 px-5 py-6 sm:px-7 sm:py-7">
      <p className="mb-3 text-sm tracking-[0.12em] text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
        先に答え
      </p>
      <div className="space-y-3">
        {paragraphs.map((p) => (
          <p key={p} className="text-base leading-[1.9] text-sumi sm:text-[17px]">
            <RichText>{p}</RichText>
          </p>
        ))}
      </div>
    </div>
  );
}

export function GuideToc({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="このページの内容" className="border-y border-border py-5">
      <p className="mb-2 text-xs tracking-wide text-sumi/60">このページの内容</p>
      <ul className="gap-x-8 sm:columns-2">
        {items.map((item) => (
          <li key={item.id} className="break-inside-avoid">
            <a href={`#${item.id}`} className="block py-1.5 text-sm leading-relaxed text-ai underline decoration-ai/25 underline-offset-4 hover:text-kincya-ink">
              <Phrase>{item.label}</Phrase>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function GuideSectionBody({ section }: { section: GuideSection }) {
  return (
    <div className="space-y-5">
      {section.body?.map((p) => (
        <p key={p} className={P}>
          <RichText>{p}</RichText>
        </p>
      ))}
      {section.table && <GuideTable table={section.table} caption={section.heading} />}
      {section.steps && (
        <ol className="space-y-4">
          {section.steps.map((s, i) => (
            <li key={s} className="flex gap-4">
              <span aria-hidden="true" className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-sumi text-xs text-white">
                {i + 1}
              </span>
              <span className={P}>
                <RichText>{s}</RichText>
              </span>
            </li>
          ))}
        </ol>
      )}
      {section.list && (
        <ul className="space-y-2.5">
          {section.list.map((item) => (
            <li key={item} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.95em] h-px w-3 shrink-0 bg-igusa" />
              <span className={P}>
                <RichText>{item}</RichText>
              </span>
            </li>
          ))}
        </ul>
      )}
      {section.after?.map((p) => (
        <p key={p} className={P}>
          <RichText>{p}</RichText>
        </p>
      ))}
    </div>
  );
}

/** 費用の目安。金額は料金表（data/prices.ts）から出し、6畳・4枚などにした金額を並べる */
export function GuidePriceList({ prices, note }: { prices: GuidePrice[]; note?: string }) {
  const lines = priceLines(prices);
  return (
    <div>
      <ul className="divide-y divide-border border-y border-border">
        {lines.map((line) => (
          <li key={line.service} className="grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <p className="text-[15px] font-medium leading-relaxed text-sumi">
                <Phrase>{line.service}</Phrase>
              </p>
              <p className="mt-0.5 text-sm leading-relaxed text-sumi/65">{line.when}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm text-sumi/75">
                {line.unit && <span className="mr-2">{line.unit}</span>}
                <span className="text-lg tabular-nums text-sumi">{line.unitPrice}</span>
              </p>
              {line.bundle && (
                <p className="mt-0.5 text-sm text-sumi/75">
                  <span className="mr-2">{line.bundleLabel}</span>
                  <span className="text-lg tabular-nums text-kincya-ink">{line.bundle}</span>
                </p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-sumi/70">
        税込の目安です。{note && <RichText>{note}</RichText>} 正式な金額は、現地を確認してからお見積もりします（無料）。{" "}
        <Link href="/price" className="text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
          料金の一覧と、枚数を入れて計算する
        </Link>
      </p>
    </div>
  );
}

/** 本文の途中に1か所だけ置く、相談の案内 */
export function GuideContact({ topic }: { topic: ContactTopicId }) {
  return (
    <div className="bg-sumi px-5 py-7 text-white sm:px-8 sm:py-8">
      <h2 className="text-lg leading-relaxed sm:text-xl">
        <Phrase>写真を見てから、直し方と費用をお返事します</Phrase>
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-white/75">
        フォームには、傷んだ所の写真を{PHOTO_LIMITS.count}枚まで付けられます。現地の確認とお見積もりは無料で、見積もりのあとに断っても費用はかかりません。
      </p>
      <Link
        href={contactHref(topic)}
        className="mt-5 inline-flex min-h-12 w-full items-center justify-center bg-kincya-ink px-7 text-[15px] tracking-wide text-white transition-colors hover:bg-do sm:w-auto"
      >
        写真を付けて相談する
      </Link>
    </div>
  );
}

export function GuideSources({ sources, checkedAt }: { sources: GuideSource[]; checkedAt: string }) {
  const [y, m, d] = checkedAt.split("-").map(Number);
  return (
    <div>
      <p className="text-sm leading-relaxed text-sumi/70">
        {y}年{m}月{d}日に、次の資料で内容を確かめました。制度や手数料は変わることがあるため、使う前に公式の案内をご確認ください。
      </p>
      <ul className="mt-3 space-y-2">
        {sources.map((s) => (
          <li key={s.url} className="text-sm leading-relaxed">
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
