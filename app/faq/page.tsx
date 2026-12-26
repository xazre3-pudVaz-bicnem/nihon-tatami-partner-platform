import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { plainText } from "@/lib/guide";
import { FAQ_GROUPS, FAQ_ITEMS } from "@/data/faq";
import FaqSection from "@/components/ui/FaqSection";
import CTASection from "@/components/ui/CTASection";
import { GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";
import Phrase from "@/components/ui/Phrase";

export const metadata: Metadata = buildMetadata({
  title: `よくある質問｜畳の張替えの費用・日数・頼み方 | ${SITE_NAME}`,
  description:
    "6畳の畳を替えるといくらか、工事は何日かかるか、家具はどうするか、見積もりのあとに断れるか。畳・襖・障子の張替えと、賃貸の原状回復、お寺やお店の工事について、よくいただく質問に答えます。",
  path: "/faq",
});

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/faq`,
  inLanguage: "ja",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: plainText(item.a) },
  })),
};

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }} />

      <GuideIndexHero crumb="よくある質問" title="よくある質問">
        費用、日数、頼み方。お問い合わせの前に、気になることを確かめてください。
      </GuideIndexHero>

      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="質問の種類" className="mb-12 border-y border-border py-4">
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {FAQ_GROUPS.map((g) => (
              <li key={g.category}>
                <a href={`#${g.category}`} className="block py-1.5 text-[15px] text-ai underline decoration-ai/25 underline-offset-4 hover:text-kincya-ink">
                  <Phrase>{g.heading}</Phrase>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-14">
          {FAQ_GROUPS.map((g) => (
            <section key={g.category} aria-labelledby={g.category}>
              <GuideHeading id={g.category}>{g.heading}</GuideHeading>
              <div className="border-y border-border">
                <FaqSection items={FAQ_ITEMS.filter((item) => item.category === g.category)} />
              </div>
            </section>
          ))}

          <GuideIndexLinks
            id="faq-more"
            heading="ほかの調べ方"
            links={[
              { href: "/problems", label: "カビ・沈み・破れなど、困っていることから直し方を探す" },
              { href: "/price#calc", label: "部屋の広さと枚数を入れて、費用を計算する" },
              { href: "/flow", label: "相談から工事が終わるまでの流れ" },
            ]}
          />
        </div>
      </div>

      <CTASection title="ここに無いことは、聞いてください" subtitle="フォームに部屋の写真を付けていただくと、直し方と概算をお返事します。現地の確認とお見積もりは無料です。" />
    </>
  );
}
