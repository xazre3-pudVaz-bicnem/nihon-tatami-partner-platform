import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { SITE_NAME } from "@/lib/site";
import { COLUMNS, COLUMN_GROUPS } from "@/data/column";
import { GUIDE_LIST } from "@/data/guides";
import CTASection from "@/components/ui/CTASection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";

export const metadata: Metadata = buildMetadata({
  title: `畳・襖・障子の選び方と基礎知識 | ${SITE_NAME}`,
  description:
    "畳の選び方、裏返し・表替え・新調の違い、畳の寿命と大きさ、畳屋の見積書の見方、賃貸の退去の費用、葛飾区での畳の処分、襖紙・障子紙・網戸の種類まで。公的な資料と料金表をもとに説明します。",
  path: "/column",
});

const GUIDE_ITEMS = GUIDE_LIST.map((g) => ({ href: g.path, title: g.title, summary: g.summary, image: g.image.src }));
const columnItems = (group: string) =>
  COLUMNS.filter((c) => c.group === group).map((c) => ({ href: `/column/${c.slug}`, title: c.title, summary: c.summary, image: c.image.src }));
const ALL_ITEMS = [...GUIDE_ITEMS, ...COLUMN_GROUPS.flatMap((g) => columnItems(g.id))];

export default function ColumnPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(ALL_ITEMS)) }} />

      <GuideIndexHero crumb="選び方と基礎知識" title="畳・襖・障子の、選び方と基礎知識">
        頼む前に知っておくと、見積もりの話が早くなることをまとめました。制度・手数料・寸法は、国や自治体の資料で確かめたものだけを載せ、確かめた日を書いています。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <GuideIndexGroup id="group-choose" heading="畳の選び方と手入れ" items={GUIDE_ITEMS} />
        {COLUMN_GROUPS.map((g) => (
          <GuideIndexGroup key={g.id} id={`group-${g.id}`} heading={g.label} items={columnItems(g.id)} />
        ))}

        <GuideIndexLinks
          id="group-more"
          heading="ほかの探し方"
          links={[
            { href: "/problems", label: "カビ・ダニ・ささくれ・沈みなど、症状から探す" },
            { href: "/purpose", label: "法事の前・入居の前など、目的から探す" },
            { href: "/price", label: "料金表と、枚数を入れて計算する" },
            { href: "/blog", label: "畳と和室のブログ" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
