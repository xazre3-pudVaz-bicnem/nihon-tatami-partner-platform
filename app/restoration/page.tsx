import type { Metadata } from "next";
import CTASection from "@/components/ui/CTASection";
import WorkExampleList from "@/components/ui/WorkExampleList";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";
import GuideTable from "@/components/guide/GuideTable";
import { RESTORATION_SERVICES } from "@/data/services";
import { ONE_LDK_ROW, ONE_ROOM_ROW, TWO_DK_ROW } from "@/data/service-guides-restoration";
import { pickExamples } from "@/data/work-examples";
import { unitPrice } from "@/lib/guide";
import { itemListSchema } from "@/lib/list-schema";
import { buildMetadata } from "@/lib/metadata";
import { contactHref } from "@/lib/contact-fields";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: `原状回復の工事｜賃貸の退去のあと・店舗の明け渡し | ${SITE_NAME}`,
  description: `賃貸の退去のあとの畳・襖・壁紙・床を、1Rなら一式${unitPrice(ONE_ROOM_ROW)}、2DKなら${unitPrice(TWO_DK_ROW)}（税込の目安）でまとめて直します。貸主・管理会社・借りていた方・店舗の方、それぞれの立場で要る説明のページを案内します。`,
  path: "/restoration",
});

const ITEMS = RESTORATION_SERVICES.map((s) => ({ href: s.href, title: s.name, summary: s.summary, image: s.image, note: s.price }));

const BY_ROLE = {
  head: ["あなたの立場", "知りたいこと", "くわしいページ"],
  rows: [
    ["貸している方（オーナー）", "費用の小さい順、もったいない順番、修繕費になるか", "[賃貸のオーナーの方へ](/business/rental-owner)"],
    ["管理会社", "負担を分けた見積書、1部屋の進み方", "[管理会社の方へ](/business/property-management)"],
    ["借りていた方", "畳・襖・壁紙の費用を、誰が払うか", "[賃貸の退去で、費用は誰が払う？](/column/rental-tatami-guide-tenant)"],
    ["都営・UR・公社に住む方", "住んでいるあいだと、退去のときの負担", "[都営・UR・公社の畳と襖](/area/katsushika/public-housing)"],
    ["店・事務所を返す方", "契約書で確かめる範囲、明け渡しの日からの逆算", "[店舗・事務所の原状回復](/restoration/store)"],
  ],
};

export default function RestorationPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(ITEMS)) }} />

      <GuideIndexHero crumb="原状回復" title="原状回復の工事（賃貸の退去のあと・店舗の明け渡し）">
        畳のある1Rなら一式{unitPrice(ONE_ROOM_ROW)}、1LDKで{unitPrice(ONE_LDK_ROW)}、和室が2部屋ある2DKで{unitPrice(TWO_DK_ROW)}が目安です（税込）。畳だけ、壁紙だけの1か所からでもお見積もりします。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <GuideIndexGroup id="menu" heading="賃貸の部屋と、店舗・事務所" items={ITEMS} />

        <section aria-labelledby="role">
          <GuideHeading id="role">立場ごとの案内</GuideHeading>
          <GuideTable table={BY_ROLE} caption="立場ごとの案内のページ" />
        </section>

        <section aria-labelledby="examples">
          <GuideHeading id="examples">工事の例と費用</GuideHeading>
          <p className="mb-5 text-sm leading-relaxed text-sumi/70">料金表の金額に、枚数や広さを掛けて計算した例です。実際の現場の記録ではありません。</p>
          <WorkExampleList examples={pickExamples(["rental-washitsu", "rental-pet", "rental-1r", "rental-2dk"])} />
        </section>

        <GuideIndexLinks
          id="more"
          heading="あわせて読む"
          links={[
            { href: "/business/vacancy-measures", label: "空室が続く部屋の、和室の直し方" },
            { href: "/interior/cross", label: "壁紙の張替え（1面だけの費用、石綿の調査）" },
            { href: "/column/katsushika-tatami-shobun", label: "葛飾区で、古い畳を処分するには" },
          ]}
        />
      </div>

      <CTASection title="空いた部屋の写真を送ってください" subtitle="退去の日と、次の入居の日も書いていただければ、直す範囲と概算をお返事します。" primaryLabel="写真を付けて相談する" primaryHref={contactHref("restoration")} />
    </>
  );
}
