import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";
import { WORK_EXAMPLE_GROUPS } from "@/data/work-examples";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Phrase from "@/components/ui/Phrase";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import PartnerWorks from "@/components/ui/PartnerWorks";
import WorkExampleList from "@/components/ui/WorkExampleList";

export const metadata: Metadata = buildMetadata({
  title: `施工実績と、金額つきの工事の例｜畳・襖・障子・原状回復 | ${SITE_NAME}`,
  description:
    "畳を縁なしの半畳に替えた現場の、工事の前と後の写真。6畳の表替え、畳と襖と障子をまとめて、退去のあとの和室、旅館の客室など、料金表の金額で計算した工事の例も載せています。",
  path: "/works",
});

const FAQS = [
  { q: "工事の例の金額で、頼めますか？", a: "料金表の「〜」の金額に枚数を掛けた目安です。畳の大きさ、傷み具合、家具の移動、古い畳の処分などで変わるため、現地を見てから正式な金額をお出しします。現地の確認とお見積もりは無料です。" },
  { q: "写真を送れば、金額が分かりますか？", a: "部屋全体と、傷んだ所の写真、枚数を送っていただければ、表替えで足りそうか、新調が要りそうかと、概算をお返事します。床の沈みや、畳の厚みは写真では分からないので、正式な金額は伺ってからになります。" },
  { q: "例に無い組み合わせも頼めますか？", a: "はい。畳だけ、襖1枚だけ、壁紙と床も一緒に、といった形でお見積もりします。部屋の広さと、気になる所をお知らせください。" },
  { q: "工事の前と後の写真は、もらえますか？", a: "はい。ご希望の方には、頼まれた現場の前と後の写真をお渡しします。管理会社・オーナーの方には、写真付きの報告書をお出しします。" },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function WorksPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />

      <section className="relative overflow-hidden bg-sumi py-10 sm:py-14">
        <div className="tatami-pattern absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "施工実績と工事の例" }]} />
          <h1 className="mt-2 text-[1.7rem] leading-snug text-white sm:text-4xl sm:leading-snug">
            <Phrase>施工実績と、工事の例</Phrase>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-[1.9] text-white/75">
            前半は、実際の現場の写真です。後半は、よくある部屋と枚数を、
            <Link href="/price" className="underline decoration-white/40 underline-offset-4 hover:text-kincya">
              料金表
            </Link>
            の金額で計算した例です。
          </p>
        </div>
      </section>

      <PartnerWorks />

      <section id="examples" aria-labelledby="examples-title" className="scroll-mt-24 bg-kiji/40 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="examples-title" className="text-2xl leading-snug text-sumi sm:text-3xl">
            <Phrase>工事の例と、費用の目安</Phrase>
          </h2>
          <p className="mb-10 mt-4 max-w-3xl text-sm leading-relaxed text-sumi/75">
            実際の現場の記録ではなく、料金表の金額に枚数を掛けて計算した例です。家具の移動、古い畳や襖の処分、駐車場の費用が要るときは、お見積もりで分けて書きます。
          </p>
          <div className="space-y-12">
            {WORK_EXAMPLE_GROUPS.map((group) => (
              <section key={group.id} aria-labelledby={`examples-${group.id}`}>
                <h3 id={`examples-${group.id}`} className="mb-5 border-l-2 border-kincya pl-4 text-xl text-sumi">
                  <Phrase>{group.heading}</Phrase>
                </h3>
                <WorkExampleList examples={group.examples} columns={3} headingLevel="h4" />
              </section>
            ))}
          </div>
          <p className="mt-10 text-sm leading-relaxed text-sumi/75">
            ほかの広さや枚数は、
            <Link href="/price#calc" className="text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              部屋の広さを入れて計算できます
            </Link>
            。
          </p>
        </div>
      </section>

      <section className="bg-shiro py-14 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-6 text-2xl text-sumi">よくある質問</h2>
          <div className="border-y border-border">
            <FaqSection items={FAQS} />
          </div>
        </div>
      </section>

      <CTASection title="お部屋の写真を、送ってください" subtitle="部屋全体と、傷んだ所の写真、枚数があれば、直し方と概算をお返事します。現地の確認とお見積もりは無料です。" />
    </>
  );
}
