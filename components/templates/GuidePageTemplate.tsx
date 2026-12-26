import Image from "next/image";
import Link from "next/link";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CTASection from "@/components/ui/CTASection";
import FaqSection from "@/components/ui/FaqSection";
import Phrase from "@/components/ui/Phrase";
import { GuideAnswer, GuideContact, GuideHeading, GuidePriceList, GuideSectionBody, GuideSources, GuideToc } from "@/components/guide/GuideParts";
import { contactHref } from "@/lib/contact-fields";
import { plainText, priceLines, type Guide, type GuideLink } from "@/lib/guide";
import { AREA_SERVED_SCHEMA, SITE_NAME, SITE_URL } from "@/lib/site";

type Props = {
  guide: Guide;
  path: string;
  /** トップの次からの道筋。最後（このページ）は自動で足す */
  parents: GuideLink[];
  eyebrow: string;
  back: GuideLink;
};

/** 案内のページの枠。先に答え → 目次 → 本文 → 費用 → 相談 → よくある質問 → 確かめた資料（工事のページは、費用を本文より先に出す） */
export default function GuidePageTemplate({ guide, path, parents, eyebrow, back }: Props) {
  const url = `${SITE_URL}${path}`;
  const image = `${SITE_URL}${guide.image.src}`;
  const organization = { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL };

  const serviceSchema = guide.pricesFirst && {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name: guide.title,
    description: guide.description,
    serviceType: guide.title,
    url,
    image,
    provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#organization`, name: SITE_NAME },
    areaServed: guide.place ? { "@type": "Place", name: guide.place } : AREA_SERVED_SCHEMA,
    offers: priceLines(guide.prices ?? [])
      .filter((line) => line.yen !== null)
      .map((line) => ({
        "@type": "Offer",
        name: line.service,
        priceCurrency: "JPY",
        priceSpecification: { "@type": "UnitPriceSpecification", minPrice: line.yen, priceCurrency: "JPY", unitText: line.unit, valueAddedTaxIncluded: true },
      })),
  };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: guide.title,
    description: guide.description,
    url,
    mainEntityOfPage: url,
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    image,
    inLanguage: "ja",
    author: organization,
    publisher: organization,
    ...(guide.sources ? { citation: guide.sources.map((s) => ({ "@type": "CreativeWork", name: s.label, url: s.url })) } : {}),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
    })),
  };

  const priceToc = guide.prices ? [{ id: "price", label: "費用の目安" }] : [];
  const toc = [
    ...(guide.pricesFirst ? priceToc : []),
    ...guide.sections.map((s, i) => ({ id: `s${i + 1}`, label: s.heading })),
    ...(guide.pricesFirst ? [] : priceToc),
    { id: "faq", label: "よくある質問" },
  ];
  const priceSection = guide.prices && (
    <section aria-labelledby="price">
      <GuideHeading id="price">費用の目安</GuideHeading>
      <GuidePriceList prices={guide.prices} note={guide.priceNote} />
    </section>
  );

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema || articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="relative overflow-hidden bg-sumi">
        <div className="tatami-pattern absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1fr_360px] lg:items-center lg:px-8">
          <div>
            <Breadcrumb items={[...parents, { label: guide.title }]} />
            <p className="mb-3 mt-2 text-xs tracking-[0.2em] text-kincya">{eyebrow}</p>
            <h1 className="text-[1.7rem] leading-snug text-white sm:text-4xl sm:leading-snug">
              <Phrase>{guide.title}</Phrase>
            </h1>
          </div>
          <figure className="hidden lg:block">
            <div className="relative h-52 overflow-hidden">
              <Image src={guide.image.src} alt={guide.image.alt} fill sizes="360px" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-right text-xs text-white/50">{guide.image.caption ?? "写真はイメージです"}</figcaption>
          </figure>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_280px] lg:px-8">
        <article className="min-w-0 space-y-14 sm:space-y-16">
          <div className="space-y-8">
            <GuideAnswer paragraphs={guide.answer} />
            <GuideToc items={toc} />
          </div>

          {guide.pricesFirst && priceSection}

          {guide.sections.map((section, i) => (
            <section key={section.heading} aria-labelledby={`s${i + 1}`}>
              <GuideHeading id={`s${i + 1}`}>{section.heading}</GuideHeading>
              <GuideSectionBody section={section} />
            </section>
          ))}

          {!guide.pricesFirst && priceSection}

          <GuideContact topic={guide.contactTopic} />

          <section aria-labelledby="faq">
            <GuideHeading id="faq">よくある質問</GuideHeading>
            <div className="border-y border-border">
              <FaqSection items={guide.faqs} />
            </div>
          </section>

          {guide.sources && (
            <section aria-labelledby="sources">
              <GuideHeading id="sources">確かめた資料</GuideHeading>
              <GuideSources sources={guide.sources} checkedAt={guide.updatedAt} />
            </section>
          )}

          <p className="border-t border-border pt-6">
            <Link href={back.href} className="text-sm text-ai underline decoration-ai/30 underline-offset-4 hover:text-kincya-ink">
              {back.label}
            </Link>
          </p>
        </article>

        <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <LinkList title="この工事のページ" links={guide.relatedServices} />
          <LinkList title="あわせて読む" links={guide.relatedPages} />
        </aside>
      </div>

      <CTASection primaryHref={contactHref(guide.contactTopic)} />
    </>
  );
}

function LinkList({ title, links }: { title: string; links: GuideLink[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <h2 className="border-b border-sumi/25 pb-2 text-base text-sumi">{title}</h2>
      <ul className="divide-y divide-border">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block py-3 text-sm leading-relaxed text-sumi/85 transition-colors hover:text-kincya-ink">
              <Phrase>{link.label}</Phrase>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
