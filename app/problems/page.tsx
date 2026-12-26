import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { SITE_NAME } from "@/lib/site";
import { PROBLEMS, PROBLEM_CATEGORIES } from "@/data/problems";
import CTASection from "@/components/ui/CTASection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";

export const metadata: Metadata = buildMetadata({
  title: `畳・襖・障子・壁紙・床のお悩みと直し方 | ${SITE_NAME}`,
  description:
    "畳のカビ・ダニ・臭い・ささくれ・沈み・シミ、襖や障子の破れ、壁紙や床の傷み。症状ごとに、自分でできる手当てと、張替えに進む目安、費用の目安を説明します。",
  path: "/problems",
});

const itemOf = (p: (typeof PROBLEMS)[number]) => ({ href: `/problems/${p.slug}`, title: p.title, summary: p.summary });

export default function ProblemsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(PROBLEMS.map(itemOf))) }} />

      <GuideIndexHero crumb="畳・襖・床のお悩み" title="畳・襖・障子・壁紙・床の、お悩みと直し方">
        症状に近いものを選んでください。自分でできる手当てと、張替えに進む目安、費用の目安を、それぞれのページで説明しています。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {PROBLEM_CATEGORIES.map((cat) => (
          <GuideIndexGroup key={cat.value} id={`cat-${cat.value}`} heading={cat.label} items={PROBLEMS.filter((p) => p.category === cat.value).map(itemOf)} />
        ))}

        <GuideIndexLinks
          id="cat-public"
          heading="お住まいごとの案内"
          links={[
            { href: "/area/katsushika/public-housing", label: "都営住宅・UR・公社の、畳と襖の張替え（誰が払うか）" },
            { href: "/column/rental-tatami-guide-tenant", label: "賃貸の退去で、畳・襖・障子の費用は誰が払うか" },
            { href: "/area/katsushika/kaigo-jutaku-kaishu", label: "介護保険で、畳を板の床に替える（葛飾区）" },
            { href: "/column/katsushika-tatami-shobun", label: "葛飾区で、古い畳を処分する" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
