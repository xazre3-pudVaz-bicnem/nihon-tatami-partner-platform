import type { Metadata } from "next";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import { GuideIndexHero, GuideIndexLinks } from "@/components/guide/GuideIndex";
import { GuideContact, GuideHeading, GuideSectionBody } from "@/components/guide/GuideParts";
import { HOME_FLOW } from "@/data/home";
import { plainText, type GuideSection } from "@/lib/guide";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: `畳替えの流れと日数｜相談から敷き戻しまで | ${SITE_NAME}`,
  description:
    "畳の張替えを頼むときの流れを、相談、現地の確認（無料）、見積もり、工事、確認の順に説明します。工事ごとの日数と、部屋が使えない時間、前の日までに動かしておく物、会社や空室の工事の進め方も。",
  path: "/flow",
});

const SECTIONS: GuideSection[] = [
  {
    heading: "工事ごとの日数と、部屋の使い方",
    table: {
      head: ["工事", "日数の目安", "そのあいだの部屋"],
      rows: [
        ["畳の裏返し・表替え", "翌日〜2日ほど。枚数が少なければ、その日のうちに戻せることもある", "床板だけになる。歩けるが、布団は敷けない"],
        ["畳の新調・縁なし畳", "測ってから数日", "新しい畳を敷く日まで、いまの畳を使える"],
        ["襖・障子の張替え", "引き取って数日", "戸の無い状態で使う"],
        ["壁紙の張替え", "6畳の壁と天井で、1日ほど", "その日は入れない。家具は部屋の中央か、ほかの部屋へ"],
        ["床の上貼り・張替え", "6畳の上貼りで1日ほど。張替えは数日", "終わるまで入れない"],
      ],
    },
    after: ["畳と壁紙と襖を一緒に直すときは、壁紙、床、襖と障子、畳の順に進めます。新しい畳を、のりや粉で汚さないためです。"],
  },
  {
    heading: "前の日までに、しておくこと",
    list: [
      "座卓、座布団、小さな棚は、隣の部屋へ移しておきます。大きなタンスや本棚は、見積もりのときに見せてください。",
      "壁や鴨居に掛けた物、割れやすい物は、外しておきます。",
      "仏壇のある部屋は、動かすかどうかを、見積もりのときに決めます。",
      "車を止める場所をお知らせください。マンションは、管理組合への届け出と、作業のできる時間も確かめます。",
      "犬や猫は、戸を開けたままにする時間があるので、別の部屋に入れておきます。",
    ],
  },
  {
    heading: "会社・施設・空室の工事の進め方",
    body: ["部屋の数や、使えない日の決まりがあるときは、日程を先に決めてから進めます。"],
    steps: [
      "住所、部屋の数、部屋の写真、終わらせたい日をお知らせください。",
      "伺って、部屋ごとに枚数と傷みを見ます。空いた部屋なら、鍵をお預かりするか、キーボックスで進めます。",
      "畳・襖・壁紙・床を、工事ごとに分けた見積書をお出しします。",
      "旅館は予約の無い日、お店は休みの日、賃貸は次の入居の日に合わせて、部屋の順番を決めます。",
      "終わったら、前と後の写真を付けた報告書をお渡しします。会社の方は、請求書でのお支払いもご相談ください。",
    ],
  },
];

const FAQS = [
  { q: "見積もりに来てもらうと、どのくらい時間がかかりますか？", a: "部屋の広さと枚数を測り、畳を1枚上げて芯と床板を見ます。見本を見て選ぶ時間もあるので、1部屋なら、ゆっくり話せる時間のある日をお知らせください。" },
  { q: "見積もりの日に、決めないといけませんか？", a: "いいえ。見積書を見て、家族や管理会社の方と相談してからお返事ください。断っても費用はかかりません。" },
  { q: "工事の日は、家にいないといけませんか？", a: "畳を引き取る時と、敷き戻す時は、立ち会いをお願いしています。そのあいだは、お出かけになってもかまいません。空いた部屋は、鍵をお預かりして進められます。" },
  { q: "お金は、いつ払いますか？", a: "工事が終わり、仕上がりを見ていただいたあとに、現金かお振り込みでお願いしています。" },
];

export default function FlowPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plainText(f.a) } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <GuideIndexHero crumb="ご依頼の流れ" title="ご相談から、畳を敷き戻すまで">
        見に伺うのも、見積もりも無料です。金額を見てから決められるので、まずは傷んだ所の写真を送ってください。
      </GuideIndexHero>

      <div className="mx-auto max-w-4xl space-y-16 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <section aria-labelledby="steps">
          <GuideHeading id="steps">住まいの工事の流れ</GuideHeading>
          <ol className="space-y-7">
            {HOME_FLOW.map((step, i) => (
              <li key={step.title} className="flex gap-4 sm:gap-6">
                <span aria-hidden="true" className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sumi text-sm text-white">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg leading-relaxed text-sumi">{step.title}</h3>
                  <p className="mt-1 text-[15px] leading-[1.9] text-sumi/85 sm:text-base sm:leading-[1.9]">{step.desc}</p>
                  <p className="mt-1 text-sm leading-relaxed text-sumi/70">{step.sub}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {SECTIONS.map((section, i) => (
          <section key={section.heading} aria-labelledby={`s${i + 1}`}>
            <GuideHeading id={`s${i + 1}`}>{section.heading}</GuideHeading>
            <GuideSectionBody section={section} />
          </section>
        ))}

        <GuideContact topic="omotegae" />

        <section aria-labelledby="faq">
          <GuideHeading id="faq">よくある質問</GuideHeading>
          <div className="border-y border-border">
            <FaqSection items={FAQS} />
          </div>
        </section>

        <GuideIndexLinks
          id="flow-more"
          heading="あわせて見る"
          links={[
            { href: "/price", label: "料金表と、枚数を入れた計算" },
            { href: "/services", label: "傷み方から、工事を選ぶ" },
            { href: "/column/katsushika-manshon-tatami", label: "マンションの和室の畳替え：管理規約と搬出" },
            { href: "/faq", label: "よくある質問の一覧" },
          ]}
        />
      </div>

      <CTASection />
    </>
  );
}
