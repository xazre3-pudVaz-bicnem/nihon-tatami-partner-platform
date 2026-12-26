import SectionHeading from "@/components/ui/motion/SectionHeading";
import Phrase from "@/components/ui/Phrase";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { HOME_REASONS } from "@/data/home";

/** 仕事の進め方。畳を敷き並べたように、線だけで区切る */
export default function ReasonsSection() {
  return (
    <section className="relative overflow-hidden bg-shiro py-24 sm:py-32">
      <div className="tatami-bg pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <SectionHeading en="How We Work" title={["葛飾畳店の、", "仕事の進め方"]} className="mb-12 sm:mb-16" />
        <ScrollReveal>
          <ul className="grid gap-px border border-kiji-dark bg-kiji-dark md:grid-cols-2 lg:grid-cols-3">
            {HOME_REASONS.map((r) => (
              <li key={r.title} className="bg-white px-6 py-8 sm:px-8 sm:py-10">
                <h3 className="border-l-2 border-kincya pl-4 text-lg leading-snug text-sumi">
                  <Phrase>{r.title}</Phrase>
                </h3>
                <p className="mt-4 text-sm leading-[1.95] text-sumi/80">{r.desc}</p>
              </li>
            ))}
          </ul>
        </ScrollReveal>
      </div>
    </section>
  );
}
