import type { Metadata } from "next";
import CTASection from "@/components/ui/CTASection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading, GuideSectionBody } from "@/components/guide/GuideParts";
import GuideTable from "@/components/guide/GuideTable";
import { INTERIOR_SERVICES } from "@/data/services";
import { CEILING_ROW, CUSHION_ROW, FLOORING_ROW, TILE_ROW, WALL_ROW } from "@/data/service-guides-interior";
import { countPrice, sumPrice, unitPrice, type GuideSection } from "@/lib/guide";
import { itemListSchema } from "@/lib/list-schema";
import { buildMetadata } from "@/lib/metadata";
import { contactHref } from "@/lib/contact-fields";
import { SITE_NAME } from "@/lib/site";

const OVERLAY_ROW = "フローリング張替え（上貼り）";

export const metadata: Metadata = buildMetadata({
  title: `壁紙・床の張替えと和室リフォーム｜6畳の費用の目安 | ${SITE_NAME}`,
  description: `壁紙は1m²${unitPrice(WALL_ROW)}、床はクッションフロアが1m²${unitPrice(CUSHION_ROW)}、フローリングの上貼りが${unitPrice(OVERLAY_ROW)}（税込の目安）。6畳にしたときの費用、畳や襖と一緒に頼むときの順番、和室リフォームと店舗の内装を案内します。`,
  path: "/interior",
});

/** 6畳（床 約9.3m²・壁 約30m²）の部屋を直すと、いくらになるか */
const SIX_MATS = {
  head: ["直す所", "広さの目安", "費用の目安（税込）", "向くとき"],
  rows: [
    ["壁紙（壁だけ）", "約30m²", countPrice(WALL_ROW, 30), "ヤニ、日焼け、はがれ"],
    ["壁紙（壁と天井）", "約39m²", sumPrice([[WALL_ROW, 30], [CEILING_ROW, 9.3]]), "臭いや、しみが天井にもある"],
    ["クッションフロア", "約9.3m²", countPrice(CUSHION_ROW, 9.3), "水を拭きたい。費用を抑えたい"],
    ["フロアタイル", "約9.3m²", countPrice(TILE_ROW, 9.3), "傷や、椅子の脚に強くしたい"],
    ["フローリング（上貼り）", "約9.3m²", countPrice(OVERLAY_ROW, 9.3), "床は沈まない。色と傷を直したい"],
    ["フローリング（張替え）", "約9.3m²", countPrice(FLOORING_ROW, 9.3), "沈む、きしむ床を、下地から直したい"],
  ],
};

const ORDER: GuideSection = {
  heading: "畳や襖と、一緒に頼むときの順番",
  steps: ["天井と壁の壁紙を直します。のりや粉が落ちるので、いちばん先です。", "床を直します。", "襖・障子・網戸を入れます。", "最後に、畳を敷きます。"],
  after: ["別々の会社に頼むときも、この順番で日程を組んでください。まとめて頼むと、家具を動かすのと、伺うのが1回で済みます。"],
};

const ITEMS = INTERIOR_SERVICES.map((s) => ({ href: s.href, title: s.name, summary: s.summary, image: s.image, note: s.price }));

export default function InteriorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(ITEMS)) }} />

      <GuideIndexHero crumb="壁紙・床・和室リフォーム" title="壁紙・床の張替えと、和室リフォーム">
        壁紙1面、床1部屋からお見積もりします。畳や襖と一緒に直すときは、1つの見積もりで、工事の順番も組みます。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="six-mats">
          <GuideHeading id="six-mats">6畳の部屋を直すと、いくらになるか</GuideHeading>
          <GuideTable table={SIX_MATS} caption="6畳の部屋の、直す所ごとの費用" />
          <p className="mt-4 text-sm leading-relaxed text-sumi/70">
            壁は、天井の高さを2.4m、窓と戸を引く前の広さで計算しています。下地の直し、家具の移動、古い床をはがす手間が要るときは、別にお見積もりします。
          </p>
        </section>

        <GuideIndexGroup id="menu" heading="工事ごとのくわしい説明" items={ITEMS} />

        <section aria-labelledby="order">
          <GuideHeading id="order">{ORDER.heading}</GuideHeading>
          <GuideSectionBody section={ORDER} />
        </section>

        <GuideIndexLinks
          id="more"
          heading="直す前に、読んでおくと役に立つページ"
          links={[
            { href: "/problems/wallpaper-stain", label: "壁紙が汚れた・はがれた（自分で直せる範囲）" },
            { href: "/problems/floor-scratch", label: "床に傷・へこみがついた" },
            { href: "/column/tatami-vs-flooring", label: "畳とフローリング、どちらにするか" },
            { href: "/restoration", label: "退去のあとの原状回復" },
            { href: "/area/katsushika/kaigo-jutaku-kaishu", label: "介護保険で、畳を板の床に替える（葛飾区）" },
          ]}
        />
      </div>

      <CTASection title="壁や床の写真を送ってください" subtitle="広さのわかる写真と、気になる所の写真から、概算をお返事します。" primaryLabel="写真を付けて相談する" primaryHref={contactHref("interior")} />
    </>
  );
}
