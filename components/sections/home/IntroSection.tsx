import Link from "next/link";
import SectionHeading from "@/components/ui/motion/SectionHeading";
import ScrollHighlightText from "@/components/ui/motion/ScrollHighlightText";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { HOME_ABOUT_ROWS, HOME_STATEMENT } from "@/data/home";
import { SITE_TEL, SITE_EMAIL } from "@/lib/site";

export default function IntroSection() {
  const rows = [
    ...HOME_ABOUT_ROWS,
    ...((SITE_TEL as string).trim() ? [{ label: "電話番号", value: SITE_TEL }] : []),
    ...((SITE_EMAIL as string).trim() ? [{ label: "メールアドレス", value: SITE_EMAIL }] : []),
  ];

  return (
    <section className="relative overflow-hidden bg-shiro py-24 sm:py-32">
      {/* 大きな輪郭文字（装飾） */}
      <p
        aria-hidden="true"
        className="text-outline pointer-events-none absolute -right-6 top-10 select-none text-[22vw] leading-none lg:text-[13rem]"
        style={{ fontFamily: "var(--font-serif)" }}
      >
        About
      </p>

      <div className="relative max-w-6xl mx-auto px-6 sm:px-10 lg:px-14">
        <SectionHeading en="About" title={["葛飾畳店とは"]} />

        <ScrollHighlightText
          text={HOME_STATEMENT}
          className="mt-14 text-[1.55rem] sm:text-3xl lg:text-[2.5rem] leading-[1.75] text-sumi [word-break:auto-phrase]"
          style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}
        />

        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-6 space-y-5 text-[15px] leading-[2] text-sumi/80">
            <ScrollReveal>
              <p>葛飾区亀有の会社、株式会社サイプレスが運営する畳の店です。畳のほかに、襖・障子・網戸の張替え、壁紙や床の工事、賃貸の部屋の原状回復もお受けしています。</p>
            </ScrollReveal>
            <ScrollReveal delay={0.08}>
              <p>
                畳は、すぐに替えなくてよいことも多いものです。拭き方や、置き方を変えるだけで済む傷みもあります。写真を送っていただければ、替えたほうがよいか、まだ使えるかからお答えします。
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.24}>
              <div className="flex flex-wrap gap-6 pt-4">
                <Link href="/about" className="link-draw pb-0.5 text-sm text-sumi tracking-wide">
                  会社情報を見る →
                </Link>
                <Link href="/contact#form" className="link-draw pb-0.5 text-sm text-kincya-ink tracking-wide">
                  写真を付けて相談する →
                </Link>
              </div>
            </ScrollReveal>
          </div>

          <dl className="md:col-span-6">
            {rows.map((row, i) => (
              <ScrollReveal
                key={row.label}
                delay={0.05 + i * 0.06}
                className="group flex gap-6 border-b border-border py-4 transition-colors duration-300 hover:border-kincya/50"
              >
                <dt className="w-28 shrink-0 text-sm tracking-wide text-sumi/65">{row.label}</dt>
                <dd className="text-sm text-sumi/80 [word-break:auto-phrase]">{row.value}</dd>
              </ScrollReveal>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
