import Breadcrumb from "@/components/ui/Breadcrumb";
import ContactForm from "@/components/contact/ContactForm";
import { SITE_EMAIL, SITE_NAME, SITE_TEL, SITE_URL } from "@/lib/site";

const CONTACT_PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": `${SITE_URL}/contact#webpage`,
  url: `${SITE_URL}/contact`,
  name: `お問い合わせ｜${SITE_NAME}`,
  description: "畳張替え・原状回復・内装工事のお問い合わせ。東京都葛飾区の全域を中心に、東京・千葉・埼玉・神奈川・群馬・栃木・茨城のご相談に対応。現地確認・お見積もり無料。",
  inLanguage: "ja",
  isPartOf: { "@id": `${SITE_URL}/#website` },
  about: { "@id": `${SITE_URL}/#organization` },
  mainEntity: { "@type": "Organization", "@id": `${SITE_URL}/#organization` },
};

/** 送ったあとの流れ（/flow と同じ内容の要約） */
const STEPS = [
  { title: "内容の確認とご連絡", text: "いただいた内容と写真を見て、電話かメールでご連絡します。" },
  { title: "現地の確認（無料）", text: "お部屋に伺い、枚数・寸法・畳床の状態を見ます。" },
  { title: "お見積もり（無料）", text: "素材と工事の内容ごとの金額をお出しします。お断りいただいても費用はかかりません。" },
];

export default function ContactPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(CONTACT_PAGE_SCHEMA) }} />
      <section className="relative overflow-hidden bg-sumi py-12 sm:py-16">
        <div className="tatami-pattern absolute inset-0 opacity-20" />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6">
          <Breadcrumb items={[{ label: "お問い合わせ" }]} />
          <h1 className="mb-4 mt-3 text-3xl text-white sm:text-4xl" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}>
            <span className="inline-block">お問い合わせ・</span>
            <span className="inline-block">無料見積もり</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-white/75">
            現地の確認とお見積もりは無料です。畳1枚のご相談から、賃貸の複数のお部屋まで承ります。
          </p>
        </div>
      </section>

      <section className="border-b border-border bg-kiji py-8">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`tel:${SITE_TEL.replace(/-/g, "")}`} className="flex flex-col items-center justify-center bg-white px-4 py-5 text-center text-sumi ring-1 ring-border transition-colors hover:ring-kincya">
              <span className="text-xs text-sumi/70">お電話でのご相談</span>
              <span className="mt-1 text-2xl tracking-wider" style={{ fontFamily: "var(--font-serif)" }}>{SITE_TEL}</span>
            </a>
            <a href={`mailto:${SITE_EMAIL}`} className="flex flex-col items-center justify-center bg-white px-4 py-5 text-center text-sumi ring-1 ring-border transition-colors hover:ring-kincya">
              <span className="text-xs text-sumi/70">メールでのご相談（写真も添付できます）</span>
              <span className="mt-1 text-base">{SITE_EMAIL}</span>
            </a>
          </div>
        </div>
      </section>

      <section id="form" className="scroll-mt-20 bg-shiro py-12 sm:py-16">
        <span id="business" className="block scroll-mt-20" aria-hidden="true" />
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <h2 className="mb-3 text-center text-2xl text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
            <span className="inline-block">お問い合わせ</span>
            <span className="inline-block">フォーム</span>
          </h2>
          <p className="mb-8 text-center text-sm leading-relaxed text-sumi/70">
            <span className="inline-block">必須は、ご相談の内容・お名前・</span>
            <span className="inline-block">ご連絡先の3つだけです。</span>
          </p>
          <ContactForm />
        </div>
      </section>

      <section className="bg-kiji/40 py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="mb-8 text-center text-xl text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
            送ったあとの流れ
          </h2>
          <ol className="grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border border-border bg-white p-6">
                <p className="mb-2 text-xs text-kincya-ink">{index + 1}</p>
                <h3 className="mb-2 text-base text-sumi" style={{ fontFamily: "var(--font-serif)" }}>{step.title}</h3>
                <p className="text-sm leading-relaxed text-sumi/70">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
