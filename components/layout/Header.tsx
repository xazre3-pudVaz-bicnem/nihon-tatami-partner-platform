"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useLenis } from "lenis/react";
import { MENU_LINKS, NAV_LINKS, SITE_NAME, SITE_TEL } from "@/lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

const TEL_HREF = `tel:${SITE_TEL.replace(/-/g, "")}`;

export default function Header() {
  const pathname = usePathname();
  const lenis = useLenis();
  const { scrollY } = useScroll();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  // スクロール方向に応じてヘッダーを隠す／出す（ページ上部では常に表示）
  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 56);
    if (open) return;
    if (y > 200 && y > prev + 4) setHidden(true);
    else if (y < prev - 4 || y <= 200) setHidden(false);
  });

  // 読み込んだ時点のスクロール位置に合わせる（effect の中で直接 setState しない。次の描画の前に1回だけ）
  useEffect(() => {
    const frame = requestAnimationFrame(() => setScrolled(window.scrollY > 56));
    return () => cancelAnimationFrame(frame);
  }, []);

  // ページ遷移したらメニューを閉じる（描画の中で前のパスと比べる。React の「props が変わったら state を直す」書き方）
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }

  // メニューを開いている間は背面のスクロールを止める（Lenis とネイティブの両方）
  // ヘッダーを出す（setHidden(false)）のは、メニューのボタンを押したとき
  // 止めるのは html（body にしない）。Lenis を止めると html が overflow: clip になり、そのとき body に overflow: hidden を付けると
  // body がスクロールの箱になって、sticky のヘッダーがページの先頭（スクロールした分だけ画面の外）へ動き、閉じるボタンが見えなくなる（2026-12-18 に直した）
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      lenis?.stop();
      root.style.overflow = "hidden";
    } else {
      lenis?.start();
      root.style.overflow = "";
    }
    return () => {
      root.style.overflow = "";
    };
  }, [open, lenis]);

  // Esc キーでメニューを閉じる
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const solid = scrolled || open;
  // トップページだけはヒーロー写真の上に重ねる半透明。他のページは白い背景の上に乗るため不透明の墨色にする
  const overHero = pathname === "/";

  return (
    <>
      <motion.header
        className={`sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-500 ${
          solid && !open
            ? "bg-kiji/95 border-b border-border/60 shadow-[0_8px_30px_-18px_rgba(30,28,26,0.35)]"
            : open
              ? "bg-sumi border-b border-white/10"
              : overHero
                ? "bg-sumi/40 border-b border-white/10"
                : "bg-sumi border-b border-white/10"
        }`}
        style={{ backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.5, ease }}
        onFocusCapture={() => setHidden(false)}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 ring-1 ring-white/10 group-hover:ring-kincya/60 transition-all duration-500 group-hover:rotate-[20deg]">
              <Image src="/logo-96.png" alt="" width={36} height={36} className="w-full h-full object-cover" priority />
            </div>
            <div>
              <span
                className={`block text-sm tracking-[0.14em] transition-colors duration-500 ${solid && !open ? "text-sumi" : "text-white"}`}
                style={{ fontFamily: "var(--font-serif)" }}
              >
                {SITE_NAME}
              </span>
              <span
                className={`block text-[9px] tracking-[0.25em] -mt-0.5 transition-colors duration-500 max-[389px]:hidden ${
                  solid && !open ? "text-sumi/70" : "text-white/65"
                }`}
              >
                KATSUSHIKA TATAMI STORE
              </span>
              <span className="sr-only">トップへ</span>
            </div>
          </Link>

          {/* Desktop nav（1280px 以上） */}
          <nav className="hidden xl:flex items-center gap-x-5 flex-1 justify-center" aria-label="メインナビゲーション">
            {NAV_LINKS.map((n) => {
              const active = isActive(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1 text-[13px] tracking-[0.04em] whitespace-nowrap transition-colors duration-300 after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:bg-kincya after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
                  } ${
                    scrolled
                      ? active ? "text-sumi" : "text-sumi/75 hover:text-sumi"
                      : active ? "text-white" : "text-white/80 hover:text-white"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {/* 電話番号（1280px 以上） */}
            <a
              href={TEL_HREF}
              className={`hidden xl:inline-block whitespace-nowrap text-[15px] tabular-nums tracking-wide transition-colors duration-300 ${scrolled ? "text-sumi hover:text-kincya-ink" : "text-white hover:text-kincya"}`}
            >
              {SITE_TEL}
            </a>
            {/* 無料見積もり（640px 以上） */}
            <Link
              href="/contact#form"
              className={`btn-shine hidden sm:inline-block text-[13px] px-5 py-2.5 tracking-wide whitespace-nowrap transition-colors duration-300 ${
                solid && !open ? "bg-sumi text-white hover:bg-ai" : "bg-kincya-ink text-white hover:bg-do"
              }`}
            >
              無料見積もり
            </Link>

            {/* 電話（1280px 未満） */}
            <a
              href={TEL_HREF}
              aria-label={`電話で相談する（${SITE_TEL}）`}
              className={`xl:hidden flex h-10 items-center gap-1.5 border px-3 text-[13px] transition-colors ${solid && !open ? "border-sumi/25 text-sumi" : "border-white/30 text-white"}`}
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                <path d="M6.6 3.5h3l1.5 4.2-2 1.5a12 12 0 0 0 5.7 5.7l1.5-2 4.2 1.5v3c0 1.2-1 2.1-2.2 2.1C11.4 19.5 4.5 12.6 4.5 5.7c0-1.2.9-2.2 2.1-2.2Z" />
              </svg>
              電話
            </a>

            {/* Hamburger（1280px 未満） */}
            <button
              className={`xl:hidden relative w-10 h-10 -mr-2 flex items-center justify-center transition-colors ${solid && !open ? "text-sumi" : "text-white"}`}
              onClick={() => {
                setOpen((v) => !v);
                setHidden(false);
              }}
              aria-label={open ? "メニューを閉じる" : "メニューを開く"}
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span className="relative block w-6 h-3">
                <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`absolute left-0 bottom-0 h-px bg-current transition-all duration-500 ${open ? "w-full -translate-y-1.5 -rotate-45" : "w-4"}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Full-screen menu（1280px 未満） */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="サイトメニュー"
            data-lenis-prevent
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.65, ease }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto overscroll-contain bg-sumi xl:hidden"
          >
            <div className="absolute inset-0 tatami-dark pointer-events-none" aria-hidden="true" />
            <div className="relative max-w-3xl mx-auto px-6 sm:px-10 py-8 sm:py-12 min-h-full flex flex-col">
              <nav aria-label="モバイルナビゲーション" className="grid sm:grid-cols-2 gap-x-10">
                {MENU_LINKS.map((n, i) => (
                  <motion.div
                    key={n.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.03, duration: 0.5, ease }}
                    className="border-b border-white/[0.07]"
                  >
                    <Link
                      href={n.href}
                      onClick={() => setOpen(false)}
                      aria-current={isActive(n.href) ? "page" : undefined}
                      className="group flex items-center gap-4 py-3.5"
                    >
                      <span
                        className={`flex-1 text-lg sm:text-xl transition-colors duration-300 ${isActive(n.href) ? "text-kincya" : "text-white/85 group-hover:text-white"}`}
                        style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.1em" }}
                      >
                        {n.label}
                      </span>
                      <span className="text-white/20 text-xs transition-all duration-300 group-hover:text-kincya group-hover:translate-x-1">→</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6, ease }}
                className="mt-8 grid sm:grid-cols-2 gap-2.5"
              >
                <Link
                  href="/contact#form"
                  onClick={() => setOpen(false)}
                  className="btn-shine flex items-center justify-center py-4 text-sm text-white tracking-[0.08em] bg-kincya-ink hover:bg-do transition-colors"
                >
                  無料見積もりを依頼する
                </Link>
                <Link
                  href="/contact?topic=business#form"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center py-4 text-sm text-white/85 tracking-[0.08em] border border-white/25 hover:bg-white/5 transition-colors"
                >
                  法人・管理会社のご相談
                </Link>
              </motion.div>
              {(SITE_TEL as string).trim() !== "" && (
                <motion.a
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  href={TEL_HREF}
                  className="mt-6 pb-4 text-center text-base text-white/85 tracking-wide hover:text-white transition-colors"
                >
                  電話で相談する {SITE_TEL}
                </motion.a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
