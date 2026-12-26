import Link from "next/link";
import RevealText from "@/components/ui/motion/RevealText";
import ScrollReveal from "@/components/ui/ScrollReveal";
import Magnetic from "@/components/ui/motion/Magnetic";
import ParallaxBackground from "@/components/ui/motion/ParallaxBackground";
import { SITE_TEL } from "@/lib/site";

export default function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-sumi text-white">
      <ParallaxBackground src="/images/nihon-tatami/hero/hero-tatami-ryokan-evening.jpg" strength={14} />
      <div className="absolute inset-0 bg-sumi/85" aria-hidden="true" />
      <div className="absolute inset-0 tatami-dark" aria-hidden="true" />
      <div
        className="glow-drift pointer-events-none absolute -left-20 top-1/4 h-[480px] w-[480px] rounded-full opacity-[0.14] blur-3xl"
        style={{ background: "radial-gradient(circle, #B88942 0%, transparent 70%)" }}
        aria-hidden="true"
      />

      {/* 対応エリア */}
      <div className="relative border-b border-white/10">
        <div className="max-w-5xl mx-auto px-6 sm:px-10 py-14 text-center">
          <ScrollReveal>
            <p className="mb-4 text-[10px] tracking-[0.42em] text-kincya uppercase">Service Area</p>
            <h2 className="mb-4 text-2xl text-white" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.08em" }}>
              対応エリア
            </h2>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-white/75">
              東京都葛飾区の全域に伺います。東京・千葉・埼玉・神奈川・群馬・栃木・茨城の1都6県のご相談もお受けしています。
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row sm:gap-8">
              <Link href="/area/katsushika" className="link-draw mx-auto pb-0.5 text-sm text-kincya sm:mx-0">
                葛飾区の対応エリア →
              </Link>
              <Link href="/area" className="link-draw mx-auto pb-0.5 text-sm text-white/70 sm:mx-0">
                全エリア詳細を確認する →
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>

      <div className="relative grid grid-cols-1 lg:grid-cols-2">
        {/* 個人のお客様 */}
        <div className="border-b border-white/10 px-6 py-20 sm:px-16 lg:border-b-0 lg:border-r">
          <ScrollReveal>
            <p className="mb-5 text-[10px] tracking-[0.42em] text-kincya uppercase">For Individual</p>
          </ScrollReveal>
          <RevealText
            lines={["お部屋の写真を、", "送ってください"]}
            className="mb-5 text-2xl leading-snug text-white sm:text-3xl"
            style={{ fontFamily: "var(--font-serif)" }}
          />
          <ScrollReveal delay={0.2}>
            <p className="mb-9 text-sm leading-relaxed text-white/75">部屋全体と、傷んだ所の写真、枚数があれば、直し方と概算をお返事します。現地の確認とお見積もりは無料です。</p>
            <Magnetic>
              <Link
                href="/contact#form"
                className="btn-shine group inline-flex items-center gap-3 bg-kincya-ink px-8 py-4 text-sm tracking-[0.12em] text-white transition-colors duration-300 hover:bg-do"
              >
                写真を付けて相談する
                <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">→</span>
              </Link>
            </Magnetic>
            {(SITE_TEL as string).trim() !== "" && (
              <div className="mt-6">
                <a
                  href={`tel:${SITE_TEL.replace(/-/g, "")}`}
                  className="text-xl tracking-wider text-white/70 transition-colors hover:text-white"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  {SITE_TEL}
                </a>
                <span className="ml-3 text-xs text-white/65">9:00〜18:00</span>
              </div>
            )}
          </ScrollReveal>
        </div>

        {/* 法人のお客様 */}
        <div className="px-6 py-20 sm:px-16">
          <ScrollReveal>
            <p className="mb-5 text-[10px] tracking-[0.42em] text-white/40 uppercase">For Business</p>
          </ScrollReveal>
          <RevealText
            lines={["会社・管理会社の方は、", "こちらから"]}
            className="mb-5 text-2xl leading-snug text-white sm:text-3xl"
            style={{ fontFamily: "var(--font-serif)" }}
          />
          <ScrollReveal delay={0.2}>
            <p className="mb-9 text-sm leading-relaxed text-white/75">工事ごとに分けた見積もりと、前と後の写真を付けた報告書をお出しします。1部屋からお受けします。</p>
            <Magnetic strength={0.2}>
              <Link
                href="/contact?topic=business#form"
                className="inline-flex items-center gap-3 border border-white/30 px-8 py-4 text-sm tracking-[0.12em] text-white transition-colors duration-300 hover:bg-white/10"
              >
                会社・管理会社の相談
              </Link>
            </Magnetic>
            <div className="mt-6">
              <Link href="/business" className="link-draw pb-0.5 text-sm text-white/75 hover:text-white">
                会社・施設のページを見る →
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
