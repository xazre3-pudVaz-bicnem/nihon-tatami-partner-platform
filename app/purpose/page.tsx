import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { SITE_NAME } from "@/lib/site";
import { PURPOSE_PAGES } from "@/data/purpose";
import CTASection from "@/components/ui/CTASection";
import GuideTable from "@/components/guide/GuideTable";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";

export const metadata: Metadata = buildMetadata({
  title: `目的から選ぶ畳・襖・内装の工事｜法事・入居・売却・ペット・高齢の家族 | ${SITE_NAME}`,
  description:
    "法事や来客の前、引っ越しの前、家を売る前に和室を整えたい。ペットや高齢の家族に合う畳と床にしたい。目的ごとに、何から替えるか、頼む時期、費用の目安を説明します。",
  path: "/purpose",
});

/** 目的ごとの早見表（中身は、それぞれのページの答えと同じにそろえる。data/purpose.ts を直したら、ここも見る） */
const QUICK = {
  head: ["目的", "先に替えるところ", "頼む時期・先にすること"],
  rows: [
    ["[法事・来客の前](/purpose/before-ceremony)", "畳の表替え。次に、黄ばんだ障子", "3週間前までに相談。日にちが足りないときは、使う1部屋だけ"],
    ["[引っ越しの前](/purpose/before-moving-in)", "壁紙、床、襖と障子、最後に畳", "鍵を受け取った後、荷物を入れる前。2週間あるとよい"],
    ["[家を売る前](/purpose/before-property-sale)", "写真に写る畳と、破れた襖・障子", "先に不動産会社へ、直したほうがよいかを聞く"],
    ["[今の家具に合う和室](/purpose/modern-japanese-room)", "縁の無い畳と、無地の襖", "費用の小さい所から順に。途中で止めてもよい"],
    ["[犬・猫と暮らす部屋](/purpose/pet-friendly-room)", "爪なら和紙か樹脂の畳。粗相なら樹脂の畳か、ビニールの床", "においが残るときは、畳を上げて床板から見る"],
    ["[高齢の家族の部屋](/purpose/elderly-friendly-room)", "畳のへりや敷居など、つまずくところ", "介護保険を使うときは、工事の前に申請する"],
  ],
};

const ITEMS = PURPOSE_PAGES.map((p) => ({ href: `/purpose/${p.slug}`, title: p.title, summary: p.summary, image: p.image.src }));

export default function PurposeIndexPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(ITEMS)) }} />

      <GuideIndexHero crumb="目的から探す" title="目的から選ぶ、畳・襖・内装の工事">
        いつまでに、何のために直すかで、替える順番と選ぶ材料が変わります。近いものを選んでください。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="quick">
          <GuideHeading id="quick">何から替えて、いつ頼むか</GuideHeading>
          <GuideTable caption="目的ごとの、先に替えるところと頼む時期" table={QUICK} />
        </section>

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

        <GuideIndexLinks
          id="group-more"
          heading="困っている傷みから探す・費用を見る"
          links={[
            { href: "/problems", label: "畳・襖・障子の傷みから、直し方を探す" },
            { href: "/price", label: "畳・襖・障子・壁紙・床の料金表" },
            { href: "/flow", label: "写真で概算を聞いてから、工事が終わるまでの流れ" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
