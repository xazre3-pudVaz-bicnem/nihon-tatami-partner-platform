import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import Phrase from "@/components/ui/Phrase";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { HOME_SIGNS } from "@/data/home";

/** 困っていることから、直し方のページへ。費用の目安も、ここで見える */
export default function SignsSection() {
  return (
    <section className="relative bg-kiji py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <SectionHeading
          en="Signs"
          title={["いま、困っているところは", "どこですか"]}
          lead="自分で直せるもの、張替えになるもの、その費用の目安を、傷みごとにまとめています。"
          className="mb-10 sm:mb-14"
        />
        <ScrollReveal>
          <ul className="grid gap-px overflow-hidden border border-border bg-border sm:grid-cols-2">
            {HOME_SIGNS.map((item) => (
              <li key={item.href} className="bg-white">
                <Link href={item.href} className="group flex h-full items-center gap-4 px-5 py-5 transition-colors duration-300 hover:bg-shiro sm:px-7 sm:py-6">
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg leading-snug text-sumi group-hover:text-ai" style={{ fontFamily: "var(--font-serif)" }}>
                      <Phrase>{item.sign}</Phrase>
                    </span>
                    <span className="mt-1.5 block text-sm leading-relaxed text-sumi/75">
                      <Phrase>{item.work}</Phrase>
                    </span>
                    <span className="mt-1 block text-sm tabular-nums text-kincya-ink">{item.cost}</span>
                  </span>
                  <span aria-hidden="true" className="shrink-0 text-sm text-kincya-ink transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </ScrollReveal>
        <p className="mt-8 text-sm leading-relaxed text-sumi/75">
          費用は税込の目安です。臭い、ダニ、縁の破れ、壁紙や床の傷は、
          <Link href="/problems" className="text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
            お悩みの一覧
          </Link>
          にあります。
        </p>
      </div>
    </section>
  );
}
