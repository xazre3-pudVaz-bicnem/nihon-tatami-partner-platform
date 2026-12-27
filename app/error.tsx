"use client";

import Link from "next/link";
import { useEffect } from "react";
import { SITE_TEL } from "@/lib/site";

/**
 * ページの表示中に問題が起きたときの画面（2026-12-27。これが無いと、Next.js の英語だけの画面になる）。
 * 通信が途中で切れたときや、サイトの更新の直後に開いたままのページで起きることがある。読み込み直すと直ることが多い。
 */
export default function ErrorPage({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
    // 長いページの途中で切り替わると、画面の位置が下に残って、この案内が見えない。先頭に戻す
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [error]);
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-kiji relative overflow-hidden">
      <div className="absolute inset-0 tatami-bg opacity-30" aria-hidden="true" />
      <div className="relative text-center px-6 py-24 max-w-lg mx-auto">
        <h1 className="text-2xl sm:text-3xl text-sumi mb-4" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}>
          <span className="inline-block">ページを</span>
          <span className="inline-block">表示できませんでした</span>
        </h1>
        <p className="text-sm text-sumi/75 leading-relaxed mb-10">
          通信の状態や、サイトの更新の直後などで、うまく表示できなかった可能性があります。読み込み直すと、表示できることがあります。
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3 mb-10">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bg-sumi text-white text-sm px-10 py-3.5 tracking-wider hover:bg-sumi/80 transition-colors duration-300"
          >
            もう一度読み込む
          </button>
          <Link href="/" className="border border-border bg-white text-sm text-sumi px-10 py-3.5 hover:border-kincya hover:text-kincya-ink transition-colors duration-200">
            トップへ戻る
          </Link>
        </div>
        <p className="text-sm text-sumi/75 leading-relaxed">
          くり返し表示されるときは、お電話
          <a href={`tel:${SITE_TEL.replace(/-/g, "")}`} className="inline-block mx-1 text-sumi underline underline-offset-4">
            {SITE_TEL}
          </a>
          でお知らせください。
        </p>
      </div>
    </div>
  );
}
