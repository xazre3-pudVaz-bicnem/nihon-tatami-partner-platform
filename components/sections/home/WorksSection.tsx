import Image from "next/image";
import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import WorkExampleList from "@/components/ui/WorkExampleList";
import { PARTNER_WORKS } from "@/data/partner-works";
import { pickExamples } from "@/data/work-examples";

const EXAMPLES = pickExamples(["omotegae-6", "washitsu-all", "herinashi-12", "shinchou-6", "rental-washitsu", "store-koagari"]);

/** 実際の現場の前と後の写真（提携の施工店の施工）と、料金表の金額で計算した工事の例 */
export default function WorksSection() {
  const work = PARTNER_WORKS[0];
  return (
    <section className="relative bg-shiro py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <SectionHeading en="Works" title={["施工実績と、", "金額つきの工事の例"]} className="mb-12" />

        <ScrollReveal>
          <figure className="border border-border bg-white p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {(
                [
                  ["施工前", work.before],
                  ["施工後", work.after],
                ] as const
              ).map(([label, photo]) => (
                <div key={label} className="relative overflow-hidden bg-kiji">
                  <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 639px) 90vw, 560px" className="h-auto w-full" />
                  <span className="absolute left-0 top-0 bg-sumi px-3 py-1.5 text-xs tracking-wider text-white">{label}</span>
                </div>
              ))}
            </div>
            <figcaption className="mt-4 text-sm leading-relaxed text-sumi/75">
              {work.text}提携の施工店が施工しました。
            </figcaption>
          </figure>
        </ScrollReveal>

        <h3 className="mb-2 mt-14 text-xl text-sumi sm:text-2xl">この部屋なら、いくらくらい</h3>
        <p className="mb-6 max-w-2xl text-sm leading-relaxed text-sumi/75">料金表の金額に、枚数を掛けて計算した例です。正式な金額は、現地を見てからお出しします（無料）。</p>
        <WorkExampleList examples={EXAMPLES} columns={3} headingLevel="h4" />

        <p className="mt-10 flex flex-wrap gap-x-10 gap-y-3 text-sm">
          <Link href="/works" className="link-draw pb-0.5 text-ai">
            ほかの例を見る →
          </Link>
          <Link href="/price#calc" className="link-draw pb-0.5 text-ai">
            部屋の広さを入れて計算する →
          </Link>
        </p>
      </div>
    </section>
  );
}
