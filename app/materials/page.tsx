import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { itemListSchema } from "@/lib/list-schema";
import { unitPrice } from "@/lib/guide";
import { SITE_NAME } from "@/lib/site";
import CTASection from "@/components/ui/CTASection";
import GuideTable from "@/components/guide/GuideTable";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";

export const metadata: Metadata = buildMetadata({
  title: `畳表の種類と材料｜い草・和紙・樹脂・琉球畳の比べ方 | ${SITE_NAME}`,
  description:
    "畳の表に使う材料の一覧です。い草（国産・中国産）、和紙、樹脂、七島い草の琉球畳を、向く部屋と1枚の費用で並べました。縁なしの半畳、色のある畳、畳縁の選び方のページにもつながります。",
  path: "/materials",
});

const T = "/images/nihon-tatami/tatami";

const SURFACES = [
  { href: "/materials/igusa", title: "い草", summary: "香りと、足ざわりのやわらかさ。国産と中国産、等級と品種の違い。", image: `${T}/tatami-craftsman-01.jpg` },
  { href: "/services/washi-tatami", title: "和紙", summary: "和紙を巻いて樹脂で包んだ糸の畳。日に焼けにくく、色が選べる。", image: `${T}/tatami-room-modern-01.jpg` },
  { href: "/services/resin-tatami", title: "樹脂", summary: "水拭きができる。店の小上がり、ペットのいる部屋。", image: `${T}/tatami-room-rental-01.jpg` },
  { href: "/services/ryukyu-tatami", title: "琉球畳（七島い草）", summary: "太くて丈夫な七島い草を使った、縁の無い畳。", image: `${T}/tatami-room-ryokan-lantern-01.jpg` },
];

const SHAPES = [
  { href: "/services/herinashi-tatami", title: "縁なし畳", summary: "半畳を並べて、市松に見せる畳。い草・和紙・樹脂から選ぶ。", image: `${T}/tatami-room-herinashi-01.jpg` },
  { href: "/services/color-tatami", title: "色のある畳", summary: "灰・墨・藍など。部屋の床や壁との合わせ方。", image: `${T}/tatami-room-minimal-01.jpg` },
  { href: "/services/tatami-beri", title: "畳縁（たたみべり）", summary: "無地・柄・紋縁。縁の色で変わる、部屋の見え方。", image: `${T}/tatami-room-large-01.jpg` },
];

export default function MaterialsPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema([...SURFACES, ...SHAPES])) }} />

      <GuideIndexHero crumb="畳表の材料" title="畳表の材料と、縁の選び方">
        畳は、表に張る材料で、手入れのしかたと、長持ちのしかたが変わります。部屋の使い方に合うものを選んでください。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="quick">
          <GuideHeading id="quick">部屋から選ぶ</GuideHeading>
          <GuideTable
            caption="部屋から選ぶ畳表の材料"
            table={{
              head: ["部屋", "向く材料", "理由", "表替え1枚（税込の目安）"],
              rows: [
                ["客間、仏間、寝る部屋", "[国産のい草](/materials/igusa)", "香りと足ざわり。裏返して、もう一度使える", unitPrice("畳 表替え（国産い草・機械すき）")],
                ["日の当たる部屋、子どもの部屋", "[和紙](/services/washi-tatami)", "色が変わりにくく、こぼした物が染み込みにくい", unitPrice("畳 表替え（和紙畳）")],
                ["ペットの部屋、店の小上がり", "[樹脂](/services/resin-tatami)", "水拭きができ、水に強い", unitPrice("畳 表替え（樹脂畳）")],
                ["次の募集を急ぐ、貸す部屋", "中国産のい草", "費用を抑えて、見た目を新しくできる", unitPrice("畳 表替え（中国産い草）")],
              ],
            }}
          />
        </section>

        <GuideIndexGroup id="group-surface" heading="畳の表に使う材料" items={SURFACES} />
        <GuideIndexGroup id="group-shape" heading="形・色・縁" items={SHAPES} />

        <GuideIndexLinks
          id="group-compare"
          heading="くらべて決める"
          links={[
            { href: "/compare/igusa-washi-resin", label: "い草・和紙・樹脂を、日焼け・水・費用でくらべる" },
            { href: "/guide/how-to-choose-tatami", label: "部屋の使い方で選ぶ、畳の選び方" },
            { href: "/compare/omotegae-uragaeshi-shinchou", label: "裏返し・表替え・新調の、どれを頼むか" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
