import Link from "next/link";
import Image from "next/image";
import type { CSSProperties } from "react";
import Marquee from "@/components/ui/motion/Marquee";
import Phrase from "@/components/ui/Phrase";
import { TOWNS, TOWN_SLUGS } from "@/data/katsushika-facts";
import { NEIGHBOURS, NEIGHBOUR_SLUGS, neighbourPath } from "@/data/neighbour-areas";
import { GROUP_SITES, OPERATOR, OPERATOR_ADDRESS, SITE_NAME, SITE_TEL, SITE_EMAIL } from "@/lib/site";

const hasTel = (SITE_TEL as string).trim() !== "";
const hasEmail = (SITE_EMAIL as string).trim() !== "";

const FOOTER_LINKS: { heading: string; links: { label: string; href: string }[] }[] = [
  {
    heading: "畳の工事",
    links: [
      { label: "表替え", href: "/services/tatami-omotegae" },
      { label: "裏返し", href: "/services/tatami-uragaeshi" },
      { label: "新調", href: "/services/tatami-shinchou" },
      { label: "縁なし畳", href: "/services/herinashi-tatami" },
      { label: "和紙の畳", href: "/services/washi-tatami" },
      { label: "樹脂の畳", href: "/services/resin-tatami" },
    ],
  },
  {
    heading: "襖・障子・内装",
    links: [
      { label: "襖の張替え", href: "/fusuma" },
      { label: "障子の張替え", href: "/shoji" },
      { label: "網戸の張替え", href: "/area/katsushika/amido" },
      { label: "壁紙の張替え", href: "/interior/cross" },
      { label: "床の張替え", href: "/interior/floor" },
      { label: "和室のリフォーム", href: "/interior/house-renovation" },
      { label: "退去のあとの原状回復", href: "/restoration/rental" },
    ],
  },
  {
    heading: "会社・施設・貸主の方",
    links: [
      { label: "管理会社", href: "/business/property-management" },
      { label: "賃貸オーナー", href: "/business/rental-owner" },
      { label: "不動産会社", href: "/business/real-estate" },
      { label: "旅館・ホテル", href: "/business/ryokan" },
      { label: "寺院・神社", href: "/business/temple-shrine" },
      { label: "店舗・飲食店", href: "/business/store" },
    ],
  },
  {
    heading: "調べる・選ぶ",
    links: [
      { label: "料金の一覧と計算", href: "/price" },
      { label: "ご依頼の流れ", href: "/flow" },
      { label: "お悩みと直し方", href: "/problems" },
      { label: "目的から選ぶ", href: "/purpose" },
      { label: "よくある質問", href: "/faq" },
      { label: "コラム", href: "/column" },
      { label: "ブログ", href: "/blog" },
    ],
  },
  {
    heading: "葛飾区にお住まいの方",
    links: [
      { label: "葛飾区の畳屋・料金", href: "/area/katsushika" },
      { label: "葛飾区の畳の料金", href: "/area/katsushika/guide-tatami-price" },
      { label: "急ぎの畳替え", href: "/area/katsushika/emergency" },
      { label: "都営・UR・公社の部屋", href: "/area/katsushika/public-housing" },
      { label: "介護保険の住宅改修", href: "/area/katsushika/kaigo-jutaku-kaishu" },
      { label: "古い畳の捨て方", href: "/column/katsushika-tatami-shobun" },
    ],
  },
  { heading: "葛飾区の町", links: TOWN_SLUGS.map((slug) => ({ label: TOWNS[slug].name, href: `/area/katsushika/${slug}` })) },
  {
    heading: "近くの市区",
    links: [...NEIGHBOUR_SLUGS.map((slug) => ({ label: NEIGHBOURS[slug].name, href: neighbourPath(slug) })), { label: "対応エリアの全体", href: "/area" }],
  },
  {
    heading: "葛飾畳店について",
    links: [
      { label: "会社情報", href: "/about" },
      { label: "施工実績と工事の例", href: "/works" },
      { label: "お問い合わせ", href: "/contact#form" },
      { label: "プライバシーポリシー", href: "/privacy" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative bg-sumi text-white overflow-hidden pb-16 md:pb-0">
      <div className="absolute inset-0 tatami-dark pointer-events-none" aria-hidden="true" />
      {/* 金色の光 */}
      <div
        className="glow-drift pointer-events-none absolute -top-40 left-1/3 h-[420px] w-[420px] rounded-full opacity-[0.12] blur-3xl"
        style={{ background: "radial-gradient(circle, #B88942 0%, transparent 70%)" }}
        aria-hidden="true"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-20 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 mb-14">
          {/* Brand */}
          <div className="lg:col-span-3">
            <Link href="/" className="group inline-flex items-center gap-3 mb-5">
              <div className="w-11 h-11 rounded-full overflow-hidden shrink-0 ring-1 ring-white/10 transition-transform duration-700 group-hover:rotate-[20deg]">
                <Image src="/logo-96.png" alt="" width={44} height={44} className="w-full h-full object-cover" />
              </div>
              <div>
                <span className="block text-base tracking-[0.14em]" style={{ fontFamily: "var(--font-serif)" }}>
                  {SITE_NAME}
                </span>
                <span className="block text-[10px] text-white/60 tracking-[0.16em]">KATSUSHIKA TATAMI STORE</span>
                <span className="sr-only">トップへ</span>
              </div>
            </Link>
            <p className="mb-6 max-w-sm text-[13px] leading-relaxed text-white/70">
              東京都葛飾区の畳屋です。畳の裏返し・表替え・新調、襖・障子・網戸の張替え、壁紙と床、原状回復まで。
            </p>
            <div className="space-y-2">
              {hasTel && (
                <a
                  href={`tel:${SITE_TEL.replace(/-/g, "")}`}
                  className="block text-lg text-white/85 hover:text-kincya transition-colors tracking-wider"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {SITE_TEL}
                </a>
              )}
              {hasEmail && (
                <a href={`mailto:${SITE_EMAIL}`} className="block text-[13px] text-white/70 hover:text-white transition-colors">
                  {SITE_EMAIL}
                </a>
              )}
              <Link href="/contact#form" className="link-draw inline-block text-[13px] text-kincya hover:text-kincya transition-colors pb-0.5 mt-1">
                お問い合わせフォーム →
              </Link>
            </div>
            <div className="mt-6 space-y-1 text-xs leading-relaxed text-white/70">
              <p>
                運営会社：
                <a href={OPERATOR.url} className="underline decoration-white/25 underline-offset-4 hover:text-white">{OPERATOR.name}</a>
              </p>
              <p>{OPERATOR_ADDRESS}</p>
            </div>
            <ul className="mt-5 space-y-2 text-xs text-white/70">
              {GROUP_SITES.map((g) => (
                <li key={g.url}>
                  <a href={g.url} className="hover:text-white">
                    <span className="inline-block">{g.what}：</span>
                    <span className="inline-block underline decoration-white/25 underline-offset-4">{g.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 min-[360px]:gap-x-8 gap-y-10">
            {FOOTER_LINKS.map((col) => (
              <div key={col.heading}>
                <p className="mb-3 text-[13px] tracking-[0.04em] text-kincya">
                  <Phrase>{col.heading}</Phrase>
                </p>
                <ul className={col.links.length > 8 ? "columns-2 gap-x-4" : ""}>
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="inline-block py-1.5 text-[13px] leading-snug text-white/75 transition-colors duration-200 hover:text-white">
                        <Phrase>{link.label}</Phrase>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 流れる大きな店名（装飾） */}
      <Marquee duration={60} className="relative border-y border-white/[0.06] py-6">
        {["KATSUSHIKA TATAMI STORE", "葛飾畳店", "葛飾区の畳張替え"].map((t) => (
          <span key={t} className="flex items-center">
            <span
              className="text-outline px-8 text-5xl sm:text-7xl whitespace-nowrap"
              style={{ fontFamily: "var(--font-serif)", "--outline-color": "rgba(255,255,255,0.16)" } as CSSProperties}
            >
              {t}
            </span>
            <span className="text-kincya/40 text-2xl">✦</span>
          </span>
        ))}
      </Marquee>

      {/* Bottom */}
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-white/60">&copy; {new Date().getFullYear()} {SITE_NAME}. All rights reserved.</p>
        <div className="flex items-center gap-6 text-xs text-white/60">
          <Link href="/privacy" className="hover:text-white transition-colors">プライバシーポリシー</Link>
          <Link href="/terms" className="hover:text-white transition-colors">利用規約</Link>
        </div>
      </div>
    </footer>
  );
}
