import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { SITE_NAME, SITE_TEL, SITE_EMAIL, SITE_URL, AREA_SERVED_SCHEMA, ADDRESS_SCHEMA, PARENT_ORG_SCHEMA } from "@/lib/site";
import { HOME_READS } from "@/data/home";
import { TOWNS, TOWN_SLUGS } from "@/data/katsushika-facts";
import { getAllPosts } from "@/lib/blog";
import { unitPrice } from "@/lib/guide";
import HeroSection from "@/components/sections/home/HeroSection";
import IntroSection from "@/components/sections/home/IntroSection";
import AreaSection from "@/components/sections/home/AreaSection";
import KeywordBand from "@/components/sections/home/KeywordBand";
import ReasonsSection from "@/components/sections/home/ReasonsSection";
import ServicesSection from "@/components/sections/home/ServicesSection";
import SignsSection from "@/components/sections/home/SignsSection";
import BusinessSection from "@/components/sections/home/BusinessSection";
import WorksSection from "@/components/sections/home/WorksSection";
import PriceSection from "@/components/sections/home/PriceSection";
import FlowSection from "@/components/sections/home/FlowSection";
import HomeFaqSection from "@/components/sections/home/HomeFaqSection";
import KnowledgeSection from "@/components/sections/home/KnowledgeSection";
import FinalCtaSection from "@/components/sections/home/FinalCtaSection";

export const metadata: Metadata = buildMetadata({
  title: `葛飾区の畳張替え・表替え・新調なら葛飾畳店｜和室リフォーム・原状回復`,
  description: `葛飾区の畳の張替えなら葛飾畳店。裏返し1枚${unitPrice("畳 裏返し")}・表替え${unitPrice("畳 表替え（中国産い草）")}・新調${unitPrice("畳 新調（建材床・国産い草）")}（税込の目安）。亀有・金町・新小岩・柴又・立石など区内全域に伺い、襖・障子・内装・原状回復まで。見積もり無料。`,
  path: "/",
});

const _hasTel = (SITE_TEL as string).trim() !== "";

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: `${SITE_URL}`,
  email: SITE_EMAIL,
  description: "東京都葛飾区を中心に、畳の裏返し・表替え・新調、襖・障子・網戸の張替え、壁紙や床の工事、賃貸の原状回復。東京・千葉・埼玉・神奈川・群馬・栃木・茨城のご相談もお受けします。",
  ...(_hasTel ? { telephone: SITE_TEL } : {}),
  priceRange: "¥¥",
  address: ADDRESS_SCHEMA,
  parentOrganization: PARENT_ORG_SCHEMA,
  areaServed: AREA_SERVED_SCHEMA,
  knowsAbout: ["畳張替え", "畳表替え", "畳新調", "縁なし畳", "琉球畳", "和紙畳", "樹脂畳", "襖張替え", "障子張替え", "原状回復工事", "内装工事", "網戸張替え", "い草", "七島い草"],
  serviceType: ["畳工事", "内装工事", "原状回復"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "畳・内装工事サービス",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "畳表替え" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "畳新調" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "内装工事" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "原状回復工事" } },
    ],
  },
};

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}`,
  name: SITE_NAME,
  description: "葛飾区の畳張替え・襖・障子・内装工事・原状回復",
  inLanguage: "ja",
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
};

/** 自動投稿の記事（Vercel Blob）を新着に出すため、1時間ごとにも描き直す（公開の直後は cron が描き直しを指示する） */
export const revalidate = 3600;

export default async function HomePage() {
  const areaCards = TOWN_SLUGS.map((slug) => {
    const { name, reading, stations } = TOWNS[slug];
    return { slug, name, reading, station: stations.replace(/（.*?）/g, "") };
  });
  const latestPosts = (await getAllPosts()).slice(0, 4);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_SCHEMA) }} />

      <HeroSection areas={areaCards.map((a) => a.name)} />
      <SignsSection />
      <div className="cv-auto">
        <WorksSection />
      </div>
      <div className="cv-auto">
        <PriceSection />
      </div>
      <ServicesSection />
      <div className="cv-auto">
        <ReasonsSection />
      </div>
      <KeywordBand />
      <div className="cv-auto">
        <AreaSection areas={areaCards} />
      </div>
      <div className="cv-auto">
        <BusinessSection />
      </div>
      <div className="cv-auto">
        <FlowSection />
      </div>
      <div className="cv-auto">
        <HomeFaqSection />
      </div>
      <div className="cv-auto">
        <KnowledgeSection reads={HOME_READS} posts={latestPosts} />
      </div>
      <IntroSection />
      <div className="cv-auto">
        <FinalCtaSection />
      </div>
    </>
  );
}
