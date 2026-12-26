import type { Metadata } from "next";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import { GuideIndexGroup, GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideHeading } from "@/components/guide/GuideParts";
import GuideTable from "@/components/guide/GuideTable";
import { FITTING_SERVICES, INTERIOR_SERVICES, RESTORATION_SERVICES, TATAMI_SERVICES, type Service } from "@/data/services";
import { countPrice, plainText, unitPrice, type GuideTable as Table } from "@/lib/guide";
import { itemListSchema } from "@/lib/list-schema";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

const OMOTEGAE = "畳 表替え（国産い草・機械すき）";
const URAGAESHI = "畳 裏返し";
const SHINCHOU = "畳 新調（建材床・国産い草）";
const FUSUMA = "ふすま張替え（量産紙）";
const SHOJI = "障子張替え（普通紙）";
const AMIDO = "網戸張替え（標準ネット）";
const WALL = "クロス張替え（壁・量産）";
const OVERLAY = "フローリング張替え（上貼り）";

export const metadata: Metadata = buildMetadata({
  title: `工事の一覧と費用｜畳・襖・障子・網戸・壁紙・床 | ${SITE_NAME}`,
  description: `畳の裏返し1枚${unitPrice(URAGAESHI)}、表替え、新調、縁なし畳から、襖・障子・網戸、壁紙と床、原状回復まで。いまの傷み方から工事を選べるように、費用と日数を表にまとめました。葛飾区の全域に伺います。`,
  path: "/services",
});

/** いまの状態 → 工事・費用・日数。金額は料金表から計算する */
const CHOOSE: Table = {
  head: ["いまの状態", "向く工事", "費用の目安（税込）", "日数"],
  rows: [
    ["畳を新しくして2〜3年。表だけ少し焼けた", "[裏返し](/services/tatami-uragaeshi)", `6畳 ${countPrice(URAGAESHI, 6)}`, "翌日〜2日ほど"],
    ["畳がささくれる、色が濃く焼けた。踏んでも沈まない", "[表替え](/services/tatami-omotegae)", `6畳 ${countPrice(OMOTEGAE, 6)}（国産い草）`, "翌日〜2日ほど"],
    ["畳を踏むと沈む、すき間がある、水をかぶった", "[新調](/services/tatami-shinchou)", `6畳 ${countPrice(SHINCHOU, 6)}`, "数日"],
    ["襖が破れた、引手のまわりが黒い", "[襖の張替え](/fusuma)", `4枚 ${countPrice(FUSUMA, 4)}`, "引き取って数日"],
    ["障子が破れた、黄ばんだ", "[障子の張替え](/shoji)", `4枚 ${countPrice(SHOJI, 4)}`, "引き取って数日"],
    ["網戸に穴があいた、触ると粉が付く", "[網戸の張替え](/services/fusuma-shoji-amido)", `4枚 ${countPrice(AMIDO, 4)}`, "枚数による"],
    ["壁紙がはがれた、ヤニやカビで汚れた", "[壁紙の張替え](/interior/cross)", `6畳の壁 ${countPrice(WALL, 30)}`, "6畳で1日ほど"],
    ["床の色や傷が気になる。沈まない", "[床の上貼り](/interior/floor)", `6畳 ${countPrice(OVERLAY, 9.3)}`, "6畳で1日ほど"],
  ],
};

const FAQS = [
  { q: "どの工事になるか、分からないときは？", a: "部屋全体と、傷んだ所の写真を送ってください。裏返しで足りるか、表替えか、新調かを、写真で見分けてお返事します。畳は、踏んで沈むかどうかも書いていただけると確かです。" },
  { q: "畳と襖と壁紙を、まとめて頼めますか？", a: "はい。1つの見積もりで、工事ごとに金額を分けて書きます。壁紙、床、襖と障子、畳の順に直すので、新しい畳をのりや粉で汚しません。" },
  { q: "1枚だけ、1か所だけでも来てもらえますか？", a: "はい。畳も襖も障子も、1枚からお見積もりします。ほかに気になる所があれば、同じ日に見ます。" },
  { q: "見積もりのあとで、断ってもいいですか？", a: "はい。現地の確認とお見積もりは無料で、断っても費用はかかりません。[見積もりから工事までの流れ](/flow)で、いつ何を決めるかを説明しています。" },
];

const items = (list: Service[]) => list.map((s) => ({ href: s.href, title: s.name, summary: s.summary, image: s.image, note: s.price }));

const GROUPS = [
  { id: "tatami", heading: "畳", items: items(TATAMI_SERVICES) },
  { id: "fittings", heading: "襖・障子・網戸", items: items(FITTING_SERVICES) },
  { id: "interior", heading: "壁紙・床・内装", items: items(INTERIOR_SERVICES) },
  { id: "restoration", heading: "原状回復", items: items(RESTORATION_SERVICES) },
];

export default function ServicesPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plainText(f.a) } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema(GROUPS.flatMap((g) => g.items))) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <GuideIndexHero crumb="工事の一覧" title="畳・襖・障子・内装の、工事の一覧">
        畳を軸に、襖・障子・網戸、壁紙と床、退去のあとの原状回復までお受けしています。いまの傷み方から、合う工事を選んでください。
      </GuideIndexHero>

      <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="choose">
          <GuideHeading id="choose">傷み方から、工事を選ぶ</GuideHeading>
          <GuideTable table={CHOOSE} caption="傷み方ごとの工事・費用・日数" />
          <p className="mt-4 text-sm leading-relaxed text-sumi/70">
            費用は、料金表の1枚・1m²の金額から計算した目安です。正式な金額は、現地を確認してからお見積もりします（無料）。
          </p>
        </section>

        {GROUPS.map((g) => (
          <GuideIndexGroup key={g.id} id={g.id} heading={g.heading} items={g.items} />
        ))}

        <section aria-labelledby="faq">
          <GuideHeading id="faq">よくある質問</GuideHeading>
          <div className="border-y border-border">
            <FaqSection items={FAQS} />
          </div>
        </section>

        <GuideIndexLinks
          id="more"
          heading="費用・症状・立場から探す"
          links={[
            { href: "/price", label: "料金の一覧と、枚数を入れて計算する" },
            { href: "/problems", label: "カビ・ダニ・破れなど、症状から探す" },
            { href: "/works", label: "施工実績と、工事の例" },
            { href: "/business", label: "会社・施設・貸主の方への案内" },
          ]}
        />
      </div>

      <CTASection title="どの工事か、写真で見分けます" subtitle="部屋全体と、傷んだ所の写真を送ってください。合う工事と概算をお返事します。" />
    </>
  );
}
