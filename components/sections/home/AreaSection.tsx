import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Marquee from "@/components/ui/motion/Marquee";
import Magnetic from "@/components/ui/motion/Magnetic";

type AreaCard = { slug: string; name: string; reading?: string; station?: string };

/** 葛飾区で暮らす人だけに要る案内 */
const FEATURED = [
  { title: "都営住宅・UR・公社", desc: "畳と襖の費用を、誰が払うか", href: "/area/katsushika/public-housing" },
  { title: "マンションの和室", desc: "届け出と、薄い畳のこと", href: "/column/katsushika-manshon-tatami" },
  { title: "介護保険の住宅改修", desc: "畳を、滑りにくい床に", href: "/area/katsushika/kaigo-jutaku-kaishu" },
  { title: "畳の捨て方", desc: "粗大ごみの手数料と申し込み", href: "/column/katsushika-tatami-shobun" },
];

export default function AreaSection({ areas }: { areas: AreaCard[] }) {
  return (
    <section className="relative overflow-hidden bg-kiji py-24 sm:py-32">
      <div className="absolute inset-0 tatami-bg pointer-events-none" aria-hidden="true" />
      {/* 背景を流れる大きな輪郭文字 */}
      <div className="pointer-events-none absolute inset-x-0 top-6 sm:top-10">
        <Marquee duration={80}>
          {["KATSUSHIKA", "葛飾区", "KATSUSHIKA", "葛飾区"].map((t, i) => (
            <span
              key={i}
              className="text-outline px-10 text-[5.5rem] sm:text-[9rem] lg:text-[11rem] leading-none whitespace-nowrap"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {t}
            </span>
          ))}
        </Marquee>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-10 lg:px-14 pt-16 sm:pt-24">
        <SectionHeading
          en="Katsushika Area"
          title={["葛飾区の全域に、", "伺います"]}
          align="center"
          lead="町ごとに、家の建ち方や畳の傷み方が違います。お住まいの町のページに、最寄り駅と、よくあるご相談をまとめました。"
        />

        {/* 区内12エリア */}
        <ul className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {areas.map((a, i) => (
            <li key={a.slug} className="h-full">
              <ScrollReveal delay={Math.min(i * 0.04, 0.4)} className="h-full">
                <Link
                  href={`/area/katsushika/${a.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden border border-border bg-white px-4 pb-4 pt-5 transition-colors duration-500 hover:border-sumi"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-bottom scale-y-0 bg-sumi transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
                  />
                  <span
                    className="relative text-lg text-sumi transition-colors duration-500 group-hover:text-white"
                    style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.12em" }}
                  >
                    {a.name}
                  </span>
                  {a.reading && (
                    <span className="relative text-xs tracking-[0.15em] text-sumi/65 transition-colors duration-500 group-hover:text-white/60">
                      {a.reading}
                    </span>
                  )}
                  {a.station && (
                    <span className="relative mt-3 text-xs leading-relaxed text-sumi/70 transition-colors duration-500 group-hover:text-kincya line-clamp-2">
                      {a.station}
                    </span>
                  )}
                  <span aria-hidden="true" className="relative mt-auto pt-3 text-xs text-sumi/40 transition-all duration-500 group-hover:translate-x-1 group-hover:text-kincya">
                    →
                  </span>
                </Link>
              </ScrollReveal>
            </li>
          ))}
        </ul>

        {/* 葛飾区向けのおすすめページ */}
        <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED.map((item, i) => (
            <ScrollReveal key={item.href} delay={0.05 + i * 0.07} className="h-full">
              <Link
                href={item.href}
                className="group flex h-full items-center justify-between gap-4 border border-border bg-shiro/70 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-kincya/60 hover:shadow-[0_18px_40px_-24px_rgba(30,28,26,0.45)]"
              >
                <span>
                  <span className="block text-base text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
                    {item.title}
                  </span>
                  <span className="mt-1 block text-sm text-sumi/75">{item.desc}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-sumi/15 text-xs text-sumi/50 transition-all duration-500 group-hover:border-kincya group-hover:bg-kincya group-hover:text-white"
                >
                  →
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>

        <ScrollReveal delay={0.1}>
          <div className="mt-14 text-center">
            <Magnetic>
              <Link
                href="/area/katsushika"
                className="btn-shine group inline-flex items-center gap-3 bg-ai px-10 py-4 text-sm text-white tracking-[0.15em] transition-colors duration-300 hover:bg-ai-light"
              >
                葛飾区のページを見る
                <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </Link>
            </Magnetic>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
