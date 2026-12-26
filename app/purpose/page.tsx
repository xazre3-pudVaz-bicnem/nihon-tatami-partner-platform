import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { SITE_NAME } from "@/lib/site";
import { PURPOSE_PAGES } from "@/data/purpose";
import CTASection from "@/components/ui/CTASection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";

export const metadata: Metadata = buildMetadata({
  title: `目的から選ぶ畳・襖・内装の工事｜法事・入居・売却・ペット・高齢の家族 | ${SITE_NAME}`,
  description:
    "法事や来客の前、引っ越しの前、家を売る前に和室を整えたい。ペットや高齢の家族に合う畳と床にしたい。目的ごとに、何から替えるか、頼む時期、費用の目安を説明します。",
  path: "/purpose",
});

const ITEMS = PURPOSE_PAGES.map((p) => ({ href: `/purpose/${p.slug}`, title: p.title, summary: p.summary, image: p.image.src }));

export default function PurposeIndexPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(ITEMS)) }} />

      <GuideIndexHero crumb="目的から探す" title="目的から選ぶ、畳・襖・内装の工事">
        いつまでに、何のために直すかで、替える順番と選ぶ材料が変わります。近いものを選んでください。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <GuideIndexGroup id="group-purpose" heading="住まいの和室" items={ITEMS} />

        <GuideIndexLinks
          id="group-business"
          heading="貸す部屋・施設・お店"
          links={[
            { href: "/business/vacancy-measures", label: "空室が続く部屋の、和室を直す" },
            { href: "/restoration/rental", label: "賃貸の退去のあとの、原状回復" },
            { href: "/business/ryokan", label: "旅館・ホテルの客室の畳" },
            { href: "/business/temple-shrine", label: "寺院・神社の畳" },
            { href: "/business/store", label: "店舗の和室・小上がり" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
