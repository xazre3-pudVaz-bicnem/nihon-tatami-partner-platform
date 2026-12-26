import type { Metadata } from "next";
import Link from "next/link";
import PriceCalculator from "@/components/price/PriceCalculator";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import WorkExampleList from "@/components/ui/WorkExampleList";
import Phrase from "@/components/ui/Phrase";
import { GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";
import GuideTable from "@/components/guide/GuideTable";
import { BUILDING_PRICES, INTERIOR_PRICES, RESTORATION_PRICES, TATAMI_PRICES, yenFrom, type PriceRow } from "@/data/prices";
import { pickExamples } from "@/data/work-examples";
import { plainText, unitPrice, type GuideTable as Table } from "@/lib/guide";
import { buildMetadata } from "@/lib/metadata";
import { AREA_SERVED_SCHEMA, SITE_NAME, SITE_URL } from "@/lib/site";

const URAGAESHI = "畳 裏返し";
const CHINA = "畳 表替え（中国産い草）";
const SHINCHOU = "畳 新調（建材床・国産い草）";
const FUSUMA = "ふすま張替え（量産紙）";
const SHOJI = "障子張替え（普通紙）";
const WALL = "クロス張替え（壁・量産）";

export const metadata: Metadata = buildMetadata({
  title: `料金表｜畳・襖・障子・壁紙・床の張替え | ${SITE_NAME}`,
  description: `畳の表替え1枚${unitPrice(CHINA)}、裏返し${unitPrice(URAGAESHI)}、新調${unitPrice(SHINCHOU)}、襖${unitPrice(FUSUMA)}、障子${unitPrice(SHOJI)}、壁紙1m²${unitPrice(WALL)}（税込の目安）。部屋の広さと枚数を入れると、合計をその場で計算できます。`,
  path: "/price",
});

/** 料金表の行 → くわしい説明のページ */
const ROW_LINKS: Record<string, string> = {
  "畳 裏返し": "/services/tatami-uragaeshi",
  "畳 表替え（中国産い草）": "/services/tatami-omotegae",
  "畳 表替え（国産い草・機械すき）": "/services/tatami-omotegae",
  "畳 表替え（国産い草・手刈り）": "/materials/igusa",
  "畳 表替え（和紙畳）": "/services/washi-tatami",
  "畳 表替え（樹脂畳）": "/services/resin-tatami",
  "畳 新調（建材床・国産い草）": "/services/tatami-shinchou",
  "畳 新調（わら床・国産い草）": "/services/tatami-shinchou",
  "畳 新調（建材床・和紙畳）": "/services/washi-tatami",
  "縁なし畳（和紙・半畳）": "/services/herinashi-tatami",
  "縁なし畳（樹脂・半畳）": "/services/herinashi-tatami",
  "琉球畳（七島い草）": "/services/ryukyu-tatami",
  "紋縁・特注縁": "/services/tatami-beri",
  "ふすま張替え（量産紙）": "/fusuma",
  "ふすま張替え（上級・鳥の子）": "/column/fusuma-type-material-guide",
  "障子張替え（普通紙）": "/shoji",
  "障子張替え（強化・プラ障子紙）": "/shoji/strong-paper",
  "網戸張替え（標準ネット）": "/column/amido-replacement-guide",
  "網戸張替え（ペット・防虫・防塵）": "/column/amido-replacement-guide",
  "クロス張替え（壁・量産）": "/interior/cross",
  "クロス張替え（天井）": "/interior/cross",
  "機能性クロス（防汚・消臭等）": "/interior/cross",
  "フローリング張替え（上貼り）": "/interior/floor",
  "フローリング張替え（張替え）": "/interior/floor",
  クッションフロア張替え: "/interior/cushion-floor",
  フロアタイル張替え: "/interior/floor-tile",
  "賃貸退去後の原状回復（1R・畳含む）": "/restoration/rental",
  "賃貸退去後の原状回復（1LDK）": "/restoration/rental",
  "賃貸退去後の原状回復（2DK・畳2室）": "/restoration/rental",
  店舗退去後の原状回復: "/restoration/store",
  不動産売買前の内装整備: "/purpose/before-property-sale",
  "店舗内装（小上がり造作含む）": "/interior/store-interior",
};

const TABLES: { id: string; heading: string; rows: PriceRow[] }[] = [
  { id: "tatami", heading: "畳", rows: TATAMI_PRICES },
  { id: "fittings", heading: "襖・障子・網戸", rows: BUILDING_PRICES },
  { id: "interior", heading: "壁紙・床", rows: INTERIOR_PRICES },
  { id: "restoration", heading: "原状回復・店舗の内装", rows: RESTORATION_PRICES },
];

/** 上の金額から変わるところ。何を見て決まるかを書く */
const CHANGES: Table = {
  head: ["変わるところ", "どう変わるか"],
  rows: [
    ["畳の大きさ", "江戸間・団地間・京間で、1枚の大きさが違います。部屋ごとに測って決めます。[畳の大きさの一覧](/column/tatami-size-guide)"],
    ["畳表の等級", "同じい草でも、産地と、1枚に使う草の量で変わります。見本を並べて選べます。[い草の等級](/materials/igusa)"],
    ["縁", "柄のある縁や紋縁は、無地の縁より高くなります。[縁の種類](/services/tatami-beri)"],
    ["芯と下地の傷み", "畳の芯や床板、壁の下地に傷みがあると、直す費用が加わります。伺ったときに見て、先にお知らせします。"],
    ["家具と、運び出す道", "大きな家具を動かすとき、階段だけの上の階のときは、手間の分が加わることがあります。"],
    ["古い畳や襖の処分", "引き取りの費用が要るときは、見積もりに分けて書きます。[ご自分で捨てる方法](/column/katsushika-tatami-shobun)"],
    ["枚数と部屋の数", "部屋数の多い工事は、段取りをまとめられるので、1枚の金額を下げられることがあります。"],
  ],
};

const FAQS = [
  { q: "表の金額に、消費税は入っていますか？", a: "はい。表の金額は、すべて税込の目安です。正式な金額は、現地を見てから、お見積もりに書きます。" },
  { q: "写真だけで、金額は分かりますか？", a: "写真と枚数があれば、概算をお返事できます。畳は、芯が傷んでいるかどうかで裏返し・表替え・新調が分かれるので、正式な金額は、畳を上げて見てから決めます。現地の確認は無料です。" },
  { q: "もっと安いチラシを見ました。何が違いますか？", a: "畳表の材料と等級、縁、処分や家具の移動が、金額に入っているかどうかで変わります。見積書を並べて、同じ条件かどうかを確かめてください。見る所は[畳屋の選び方と、見積書の見方](/column/tatami-company-selection-guide)にまとめました。" },
  { q: "葛飾区の外でも、同じ料金ですか？", a: "表の金額は同じです。遠い所では、出張の費用がかかることがあります。所在地をお知らせいただければ、伺えるかどうかと、費用の有無を先にお返事します。" },
  { q: "見積もりのあとに、追加の費用がかかることはありますか？", a: "お見積もりに書いた工事だけなら、変わりません。畳を上げたら床板が腐っていた、というように見えなかった傷みがあったときは、手を付ける前に、写真と金額をお知らせします。" },
  { q: "費用を抑えるには、どうすればいいですか？", a: "踏んで沈まない畳なら、新調ではなく表替えで足ります。新しくして2〜3年なら、裏返しがいちばん安く済みます。部屋の中の小さな家具を先に動かしておくと、手間も減ります。[3つの工事の比べ方](/compare/omotegae-uragaeshi-shinchou)で、状態ごとに選べます。" },
];

function PriceTable({ id, heading, rows }: { id: string; heading: string; rows: PriceRow[] }) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="mb-3 scroll-mt-28 text-lg text-sumi sm:text-xl">
        {heading}
      </h3>
      {/* 上下の線は枠に引く（表に引くと、Safari で1列目の幅で途切れる） */}
      <div className="border-y border-sumi/25">
        <table className="w-full bg-white text-left">
          <thead className="sr-only">
            <tr>
              <th scope="col">工事</th>
              <th scope="col">料金の目安（税込）</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => {
              const unit = row.unit.replace("（税込）", "").replace("m²", "1m²");
              return (
                <tr key={row.service} className="align-top">
                  <th scope="row" className="py-3.5 pr-4 text-[15px] font-normal leading-relaxed text-sumi sm:pl-3">
                    {ROW_LINKS[row.service] ? (
                      <Link href={ROW_LINKS[row.service]} className="underline decoration-sumi/25 underline-offset-4 transition-colors hover:text-kincya-ink">
                        <Phrase>{row.service}</Phrase>
                      </Link>
                    ) : (
                      <Phrase>{row.service}</Phrase>
                    )}
                    {row.note && (
                      <span className="block text-sm text-sumi/65">
                        <Phrase>{row.note}</Phrase>
                      </span>
                    )}
                  </th>
                  <td className="whitespace-nowrap py-3.5 text-right sm:pr-3">
                    <span className={yenFrom(row) === null ? "text-sm text-sumi/75" : "text-lg tabular-nums text-kincya-ink"}>{row.price}</span>
                    {yenFrom(row) !== null && <span className="block text-sm text-sumi/65">{unit}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function PricePage() {
  const priceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/price#service`,
    name: "畳・襖・障子・内装の張替え",
    url: `${SITE_URL}/price`,
    provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
    areaServed: AREA_SERVED_SCHEMA,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "料金表（税込の目安）",
      itemListElement: TABLES.flatMap((t) => t.rows)
        .filter((row) => yenFrom(row) !== null)
        .map((row) => ({
          "@type": "Offer",
          name: row.service,
          ...(ROW_LINKS[row.service] ? { url: `${SITE_URL}${ROW_LINKS[row.service]}` } : {}),
          priceCurrency: "JPY",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            minPrice: yenFrom(row),
            priceCurrency: "JPY",
            unitText: row.unit.replace("（税込）", ""),
            valueAddedTaxIncluded: true,
          },
        })),
    },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plainText(f.a) } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(priceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <GuideIndexHero crumb="料金表" title="畳・襖・障子・壁紙・床の料金表">
        金額は、すべて税込の目安です。正式な金額は、現地を見てからお見積もりします。現地の確認とお見積もりは無料で、見てから断っても費用はかかりません。
      </GuideIndexHero>

      <section id="calc" className="scroll-mt-20 bg-kiji/50 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <PriceCalculator />
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="table">
          <GuideHeading id="table">料金表</GuideHeading>
          <p className="-mt-1 mb-8 text-[15px] leading-relaxed text-sumi/80">工事の名前を押すと、向く部屋や日数の説明に進みます。</p>
          <div className="space-y-10">
            {TABLES.map((t) => (
              <PriceTable key={t.id} {...t} />
            ))}
          </div>
        </section>

        <section aria-labelledby="examples">
          <GuideHeading id="examples">枚数を掛けると、いくらになるか</GuideHeading>
          <p className="-mt-1 mb-6 text-[15px] leading-relaxed text-sumi/80">料金表の金額に、よくある枚数を掛けた例です。実際の現場の記録ではありません。</p>
          <WorkExampleList examples={pickExamples(["washitsu-all", "herinashi-12", "rental-washitsu", "ryokan-10"])} />
          <p className="mt-5">
            <Link href="/works#examples" className="text-sm text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              工事の例をもっと見る
            </Link>
          </p>
        </section>

        <section aria-labelledby="changes">
          <GuideHeading id="changes">表の金額から、変わるところ</GuideHeading>
          <GuideTable table={CHANGES} caption="表の金額から、変わるところ" />
        </section>

        <section aria-labelledby="faq">
          <GuideHeading id="faq">料金のよくある質問</GuideHeading>
          <div className="border-y border-border">
            <FaqSection items={FAQS} />
          </div>
        </section>

        <GuideIndexLinks
          id="price-more"
          heading="あわせて見る"
          links={[
            { href: "/area/katsushika/guide-tatami-price", label: "葛飾区の畳の料金：部屋の広さごとの表" },
            { href: "/column/rental-tatami-guide-tenant", label: "賃貸の退去で、畳・襖の費用は誰が払うか" },
            { href: "/business", label: "会社・施設の方へ：部屋数の多い工事の進め方" },
            { href: "/flow", label: "ご相談から工事までの流れ" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
