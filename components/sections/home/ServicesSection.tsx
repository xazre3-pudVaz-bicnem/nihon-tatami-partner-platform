import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ServiceShowcase, { type ShowcaseItem } from "./ServiceShowcase";
import { FITTING_SERVICES, INTERIOR_SERVICES, RESTORATION_SERVICES, TATAMI_SERVICES, type Service } from "@/data/services";

const EN: Record<string, string> = {
  "tatami-omotegae": "Omotegae",
  "tatami-uragaeshi": "Uragaeshi",
  "tatami-shinchou": "Shinchou",
  "herinashi-tatami": "Herinashi",
  "washi-tatami": "Washi",
  "resin-tatami": "Resin",
  fusuma: "Fusuma",
  shoji: "Shoji",
};

const SHOWCASE: ShowcaseItem[] = [...TATAMI_SERVICES, ...FITTING_SERVICES]
  .filter((s) => EN[s.id])
  .map((s) => ({ href: s.href, name: s.name, en: EN[s.id], desc: s.summary, image: s.image, price: s.price }));

const MORE: { heading: string; href: string; items: Service[] }[] = [
  { heading: "壁紙・床・内装", href: "/interior", items: INTERIOR_SERVICES },
  { heading: "賃貸・店舗の原状回復", href: "/restoration", items: RESTORATION_SERVICES },
];

export default function ServicesSection() {
  return (
    <section className="relative bg-kiji">
      <div className="mx-auto max-w-7xl px-6 pb-12 pt-24 sm:px-10 sm:pt-32 lg:px-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading en="Services" title={["工事の一覧"]} lead="畳を軸に、襖・障子、壁紙や床、原状回復までお受けしています。それぞれのページに、費用と日数を載せています。" />
          <ScrollReveal delay={0.2}>
            <Link href="/services" className="link-draw shrink-0 pb-0.5 text-sm text-ai tracking-wide">
              傷み方から工事を選ぶ →
            </Link>
          </ScrollReveal>
        </div>
      </div>

      <ServiceShowcase items={SHOWCASE} />

      <div className="mx-auto max-w-7xl px-6 pb-24 pt-12 sm:px-10 sm:pb-32 lg:px-14 lg:pt-2">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
          {MORE.map((group) => (
            <ScrollReveal key={group.href}>
              <div className="h-full border border-border bg-white p-6 sm:p-7">
                <div className="mb-3 flex items-baseline justify-between gap-4">
                  <h3 className="text-lg text-sumi">{group.heading}</h3>
                  <Link href={group.href} className="link-draw shrink-0 pb-0.5 text-sm text-ai">
                    すべて見る →
                  </Link>
                </div>
                <ul className={`grid border-t border-border ${group.items.length > 3 ? "sm:grid-cols-2 sm:gap-x-8" : ""}`}>
                  {group.items.map((s) => (
                    <li key={s.id} className="border-b border-border">
                      <Link href={s.href} className="group flex items-baseline justify-between gap-4 py-3.5">
                        <span className="text-[15px] leading-relaxed text-sumi transition-colors group-hover:text-ai">{s.name}</span>
                        {s.price && <span className="shrink-0 text-sm tabular-nums text-kincya-ink">{s.price}</span>}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
