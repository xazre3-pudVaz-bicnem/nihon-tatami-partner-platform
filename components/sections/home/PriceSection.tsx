import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { GuidePriceList } from "@/components/guide/GuideParts";
import { HOME_PRICES } from "@/data/home";

export default function PriceSection() {
  return (
    <section className="relative bg-cloud py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-6 sm:px-10">
        <SectionHeading en="Price" title={["1枚の費用と、", "6畳の費用"]} className="mb-10 sm:mb-12" />
        <ScrollReveal>
          <div className="border border-border bg-white px-5 py-2 sm:px-8 sm:pb-8 sm:pt-4">
            <GuidePriceList prices={HOME_PRICES} note="畳の大きさ、枚数、運び出しの条件で変わります。" />
          </div>
          <Link
            href="/price#calc"
            className="mt-8 inline-flex min-h-12 w-full items-center justify-center bg-sumi px-8 text-sm tracking-wide text-white transition-colors duration-300 hover:bg-ai sm:w-auto"
          >
            部屋の広さを入れて、費用を計算する
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}
