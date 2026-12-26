import type { Metadata } from "next";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks, type GuideIndexItem } from "@/components/guide/GuideIndex";
import { GuideHeading, GuideSectionBody } from "@/components/guide/GuideParts";
import { BUSINESS_GUIDES } from "@/data/business-guides";
import { INTERIOR_GUIDES } from "@/data/service-guides-interior";
import { RESTORATION_GUIDES } from "@/data/service-guides-restoration";
import type { ServiceGuide } from "@/data/service-guides";
import { FAQ_ITEMS } from "@/data/faq";
import type { GuideSection } from "@/lib/guide";
import { itemListSchema } from "@/lib/list-schema";
import { buildMetadata } from "@/lib/metadata";
import { contactHref } from "@/lib/contact-fields";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: `会社・施設・貸主の方へ｜畳・襖・内装の工事と報告書 | ${SITE_NAME}`,
  description:
    "不動産会社、賃貸の管理会社とオーナー、旅館、寺院・神社、飲食店の方へ。1部屋・1か所から、工事ごとに分けた見積書と、前と後の写真を付けた報告書をお渡しします。立場ごとの進め方と費用の目安、送っていただくものをまとめました。",
  path: "/business",
});

const item = (guide: ServiceGuide, summary: string): GuideIndexItem => ({ href: guide.path, title: guide.title, summary, image: guide.image.src });

const GROUPS = [
  {
    id: "rent",
    heading: "貸す・売る部屋",
    items: [
      item(BUSINESS_GUIDES.realEstate, "撮影や内覧の日から、逆に数える。持ち主に渡せる見積書と写真。"),
      item(BUSINESS_GUIDES.propertyManagement, "負担を分けた見積書と、1部屋の進み方。依頼のときに送るもの。"),
      item(BUSINESS_GUIDES.rentalOwner, "費用の小さい順の一覧。もったいない順番と、修繕費の考え方。"),
      item(BUSINESS_GUIDES.vacancy, "畳だけ、襖と壁紙まで、洋室に。費用ごとにできること。"),
    ],
  },
  {
    id: "facility",
    heading: "施設・お店",
    items: [
      item(BUSINESS_GUIDES.ryokan, "部屋数ごとの進め方。繁忙期から逆に数えた、相談の時期。"),
      item(BUSINESS_GUIDES.temple, "行事の日からの逆算。15〜100畳の費用と、紋縁の頼み方。"),
      item(BUSINESS_GUIDES.store, "拭ける畳の費用。定休日に合わせた、引き取りと敷き戻し。"),
      item(INTERIOR_GUIDES.storeInterior, "壁紙・床・小上がり。消防署への届け出と、材料の決まり。"),
      item(RESTORATION_GUIDES.store, "契約書で確かめる範囲と、明け渡しの日からの段取り。"),
    ],
  },
];

const SAME: GuideSection = {
  heading: "どの立場の方にも、同じこと",
  list: [
    "1部屋、1室、1か所からお見積もりします。現地の確認とお見積もりは無料です",
    "見積書は、工事ごとに金額を分けて書きます",
    "終わったら、前と後の写真を付けた報告書をお渡しします",
    "空いた部屋は、鍵をお預かりするか、キーボックスで進めます",
    "閉店後、定休日、休館日に合わせる日程をご相談いただけます",
    "請求書でのお支払いは、ご相談ください",
    "葛飾区の外にも伺います。遠い所では、出張の費用がかかることがあります",
  ],
};

const SEND: GuideSection = {
  heading: "はじめに、送っていただくもの",
  list: ["場所（住所）と、部屋や客室の数", "畳・襖・障子の枚数。分からなければ、部屋の写真だけで足ります", "間に合わせたい日", "作業できる曜日と時間、車を停める所"],
  after: ["お問い合わせフォームには、写真を3枚まで付けられます。図面や一覧表があるときは、フォームでその旨をお知らせください。受け取り方をお返事します。"],
};

export default function BusinessPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(GROUPS.flatMap((g) => g.items))) }} />

      <GuideIndexHero crumb="会社・施設・貸主の方へ" title="会社・施設・貸主の方への、工事の案内">
        退去のたびの原状回復、撮影前の和室、客室や座敷の畳替え。立場によって、気になることが違います。近いものを選んでください。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        {GROUPS.map((g) => (
          <GuideIndexGroup key={g.id} id={g.id} heading={g.heading} items={g.items} />
        ))}

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          {[SAME, SEND].map((section, i) => (
            <section key={section.heading} aria-labelledby={`b${i}`}>
              <GuideHeading id={`b${i}`}>{section.heading}</GuideHeading>
              <GuideSectionBody section={section} />
            </section>
          ))}
        </div>

        <section aria-labelledby="faq">
          <GuideHeading id="faq">よくある質問</GuideHeading>
          <div className="border-y border-border">
            <FaqSection items={FAQ_ITEMS.filter((f) => f.category === "btob")} />
          </div>
        </section>

        <GuideIndexLinks
          id="more"
          heading="費用と流れ"
          links={[
            { href: "/price", label: "料金の一覧と、枚数を入れて計算する" },
            { href: "/works#examples", label: "工事の例と費用" },
            { href: "/flow", label: "見積もりから工事までの流れ" },
          ]}
        />
      </div>

      <CTASection
        title="部屋の数と、間に合わせたい日をお知らせください"
        subtitle="写真があれば、直す範囲と概算を先にお返事します。"
        primaryLabel="会社・施設の相談をする"
        primaryHref={contactHref("business")}
        secondaryLabel="旅館・寺社・施設の相談をする"
        secondaryHref={contactHref("facility")}
      />
    </>
  );
}
