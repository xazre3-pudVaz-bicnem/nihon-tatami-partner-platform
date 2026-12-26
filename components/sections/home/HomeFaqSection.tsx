import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import FaqSection from "@/components/ui/FaqSection";
import { FAQ_ITEMS } from "@/data/faq";
import { HOME_FAQS } from "@/data/home";

export default function HomeFaqSection() {
  return (
    <section className="relative bg-kiji py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-6 sm:px-10">
        <SectionHeading en="FAQ" title={["よくある質問"]} className="mb-10" />
        <ScrollReveal>
          <div className="border border-border bg-white px-5 py-1 sm:px-7">
            <FaqSection items={HOME_FAQS} openFirst />
          </div>
          <p className="mt-8 text-sm">
            <Link href="/faq" className="link-draw pb-0.5 text-ai">
              ほかの質問も見る（全部で{FAQ_ITEMS.length}問）→
            </Link>
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
}
