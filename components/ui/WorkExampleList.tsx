import Link from "next/link";
import { contactHref } from "@/lib/contact-fields";
import Phrase from "@/components/ui/Phrase";
import { exampleCost, type WorkExample } from "@/data/work-examples";

/** 工事の例。合計の金額と、その内訳（料金表の1枚の金額 × 枚数）を出す */
export default function WorkExampleList({
  examples,
  columns = 2,
  headingLevel: Heading = "h3",
}: {
  examples: WorkExample[];
  columns?: 2 | 3;
  headingLevel?: "h3" | "h4";
}) {
  return (
    <ul className={`grid gap-4 sm:grid-cols-2 sm:gap-5 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {examples.map((example) => {
        const cost = exampleCost(example);
        return (
          <li key={example.id} className="flex flex-col border border-border bg-white p-5 sm:p-6">
            <Heading className="text-lg leading-relaxed text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
              <Phrase>{example.title}</Phrase>
            </Heading>
            <p className="mt-1 text-sm leading-relaxed text-sumi/70">{example.when}</p>
            <p className="mt-4 text-[1.7rem] leading-tight tabular-nums text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
              {cost.total}
              <span className="ml-2 text-xs text-sumi/65" style={{ fontFamily: "var(--font-sans)" }}>
                税込の目安
              </span>
            </p>
            <ul className="mt-3 space-y-1.5 border-t border-border pt-3 text-sm text-sumi/75">
              {cost.lines.map((line) => (
                <li key={line.label} className="flex flex-wrap justify-between gap-x-4">
                  <span>{line.label}</span>
                  <span className="ml-auto whitespace-nowrap tabular-nums">{line.calc}</span>
                </li>
              ))}
            </ul>
            <p className="mt-auto flex flex-wrap gap-x-6 gap-y-1 pt-4 text-sm">
              <Link href={example.link.href} className="inline-block py-1 text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
                {example.link.label}
              </Link>
              <Link href={contactHref(example.topic)} className="inline-block py-1 text-kincya-ink underline decoration-kincya/40 underline-offset-4 hover:text-ai">
                写真を送って見積もり
              </Link>
            </p>
          </li>
        );
      })}
    </ul>
  );
}
