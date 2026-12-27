import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_URL, SITE_TEL, SITE_EMAIL, AREA_SERVED_SCHEMA, ADDRESS_SCHEMA, GROUP_SITES, OPERATOR, OPERATOR_ADDRESS, PARENT_ORG_SCHEMA } from "@/lib/site";
import CTASection from "@/components/ui/CTASection";
import Breadcrumb from "@/components/ui/Breadcrumb";

export const metadata: Metadata = buildMetadata({
  title: `会社情報 | ${SITE_NAME}`,
  description: "葛飾畳店の事業内容と強みをご紹介します。東京都葛飾区を中心に、畳工事・内装工事・原状回復を軸として、住宅・旅館・寺社・店舗・不動産管理物件に対応する畳と空間整備の専門パートナーです。",
  path: "/about",
});

const COMPANY_INFO = [
  { label: "屋号", value: "葛飾畳店" },
  { label: "運営会社", value: OPERATOR.name, href: OPERATOR.url },
  { label: "所在地", value: OPERATOR_ADDRESS },
  { label: "事業内容", value: "畳工事・内装工事・原状回復工事" },
  { label: "電話番号", value: SITE_TEL, href: `tel:${SITE_TEL.replace(/-/g, "")}` },
  { label: "メール", value: SITE_EMAIL, href: `mailto:${SITE_EMAIL}` },
  { label: "対応地域", value: "東京都葛飾区の全域（亀有・金町・柴又・新小岩・立石など）。1都6県のご相談にも対応" },
  { label: "お問い合わせ", value: "お問い合わせフォーム（24時間受付）", href: "/contact#form" },
];

const STRENGTHS = [
  { title: "畳を軸にした専門集団", desc: "い草・和紙・樹脂・琉球畳など幅広い素材と施工方法に対応。一般住宅から旅館・寺社・店舗まで、用途に合わせた施工をご提案します。" },
  { title: "法人・管理会社への対応体制", desc: "不動産管理会社・賃貸オーナー・旅館・寺社・店舗オーナーからのご相談に対応する体制を整えています。複数物件・継続案件のご相談も承ります。" },
  { title: "内装・原状回復まで一括対応", desc: "畳だけでなく、クロス・床材・建具の内装工事も承ります。複数業者に依頼する手間を省き、空間全体を整えることができます。" },
  { title: "丁寧な現地確認と提案", desc: "施工前に必ず現地を確認し、状態・素材・ご予算に合わせた適切な施工方法をご提案。お見積もりは無料です。" },
];

const ABOUT_PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about`,
  name: `会社情報 | ${SITE_NAME}`,
  url: `${SITE_URL}/about`,
  description: "葛飾畳店の事業内容・強み・会社概要",
  inLanguage: "ja",
  mainEntity: { "@id": `${SITE_URL}/#organization` },
};

const ORG_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  telephone: SITE_TEL,
  email: SITE_EMAIL,
  description: "東京都葛飾区を中心に、畳の表替え・新調から内装工事・原状回復まで。東京・千葉・埼玉・神奈川・群馬・栃木・茨城のご相談にも対応する畳と空間整備の専門パートナー。",
  knowsAbout: [
    "畳張替え", "畳表替え", "畳新調", "縁なし畳", "琉球畳", "和紙畳", "樹脂畳", "襖張替え", "障子張替え", "原状回復工事", "内装工事",
  ],
  serviceType: ["畳工事", "内装工事", "原状回復"],
  areaServed: AREA_SERVED_SCHEMA,
  address: ADDRESS_SCHEMA,
  parentOrganization: PARENT_ORG_SCHEMA,
};

export default function AboutPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_PAGE_SCHEMA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_SCHEMA) }} />

      <section className="bg-sumi py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute inset-0 tatami-pattern opacity-20" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Breadcrumb items={[{ label: "会社情報" }]} />
          <p className="text-xs text-kincya tracking-[0.3em] mb-4 uppercase">About Us</p>
          <h1 className="text-3xl sm:text-4xl text-white mb-4" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.06em" }}>
            会社情報
          </h1>
          <p className="text-sm text-white/60 max-w-xl leading-relaxed">
            私たちは畳を通じて、日本の空間の価値を守り、次の世代に引き継ぐことを使命としています。
          </p>
        </div>
      </section>

      <section className="py-20 bg-kiji">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs text-kincya-ink tracking-[0.3em] mb-5 uppercase">Mission</p>
          <h2 className="text-3xl sm:text-4xl text-sumi mb-8 leading-snug" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.06em" }}>
            畳から、空間の価値を整える。
          </h2>
          <div className="space-y-5 text-sm text-sumi/70 leading-relaxed text-left max-w-2xl mx-auto">
            <p>畳は単なる床材ではありません。空間の清潔感・香り・格式・印象をつくり、住む人の気持ちと建物の資産価値に直接影響を与える存在です。</p>
            <p>葛飾畳店は、畳の専門性を軸にしながら、内装工事・原状回復まで一括でご相談いただける「空間整備の専門パートナー」を目指しています。</p>
            <p>個人のご家庭から、旅館・寺社・店舗、不動産管理会社・賃貸オーナーまで。規模や用途を問わず、最適な提案と施工でお応えします。</p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-shiro">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl text-sumi text-center mb-12" style={{ fontFamily: "var(--font-serif)" }}>私たちの強み</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {STRENGTHS.map((s, i) => (
              <div key={i} className="bg-kiji/40 border border-border p-7">
                <h3 className="text-base text-sumi mb-3" style={{ fontFamily: "var(--font-serif)" }}>{s.title}</h3>
                <p className="text-sm text-sumi/70 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-kiji/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl text-sumi mb-10 text-center" style={{ fontFamily: "var(--font-serif)" }}>会社概要</h2>
          <div className="bg-white border border-border overflow-hidden">
            <table className="w-full">
              <tbody className="divide-y divide-border">
                {COMPANY_INFO.map((row) => (
                  <tr key={row.label}>
                    <th className="text-left text-xs text-sumi/70 bg-kiji/40 py-4 px-6 font-normal w-32 sm:w-40 tracking-wide">{row.label}</th>
                    <td className="text-sm text-sumi py-4 px-6 [overflow-wrap:anywhere]">
                      {"href" in row && row.href ? (
                        <a href={row.href} className="underline decoration-border underline-offset-4 hover:text-ai">{row.value}</a>
                      ) : (
                        row.value
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-16 bg-shiro">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl text-sumi mb-4 text-center" style={{ fontFamily: "var(--font-serif)" }}>
            <span className="inline-block">給湯器・太陽光の</span><span className="inline-block">ご相談はこちら</span>
          </h2>
          <p className="text-sm text-sumi/70 leading-relaxed text-center mb-8">同じ{OPERATOR.name}が、葛飾区で運営しているサイトです。</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {GROUP_SITES.map((g) => (
              <li key={g.url}>
                <a href={g.url} className="group block h-full border border-border bg-white p-6 transition-colors hover:border-kincya">
                  <span className="block text-xs text-kincya-ink">{g.what}</span>
                  <span className="mt-1 block text-base text-sumi group-hover:text-ai" style={{ fontFamily: "var(--font-serif)" }}>{g.name} →</span>
                  <span className="mt-2 block text-sm leading-relaxed text-sumi/70">{g.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CTASection />
    </>
  );
}
