"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { SITE_TEL } from "@/lib/site";
import { contactHref } from "@/lib/contact-fields";

// Show the phone button only when SITE_TEL is set and not a placeholder
const isTelValid =
  SITE_TEL.trim() !== "" && !SITE_TEL.includes("XXX");

export default function StickyContactBar() {
  const [visible, setVisible] = useState(false);
  // お問い合わせのページでは出さない（入力欄と送信ボタンに重なるため）
  const onContact = usePathname() === "/contact";

  useEffect(() => {
    const handler = () => {
      setVisible(window.scrollY > window.innerHeight * 0.75);
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  if (onContact) return null;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 md:hidden transition-transform duration-300 ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
      role="complementary"
      aria-label="お問い合わせ"
    >
      <div
        className="flex h-16 border-t border-white/10"
        style={{ backgroundColor: "rgba(30,28,26,0.97)", backdropFilter: "blur(8px)" }}
      >
        {/* Phone button — only rendered when tel is configured */}
        {isTelValid && (
          <a
            href={`tel:${SITE_TEL.replace(/-/g, "")}`}
            className="flex-1 flex flex-col items-center justify-center text-white border-r border-white/10 transition-colors"
          >
            <span className="text-[13px] font-medium">電話で相談</span>
            <span className="mt-0.5 whitespace-nowrap text-[11px] text-white/80">{SITE_TEL}</span>
          </a>
        )}

        {/* Primary CTA — 無料見積もり */}
        <Link
          href={contactHref()}
          className={`flex items-center justify-center text-white text-[15px] font-semibold transition-opacity hover:opacity-90 ${
            isTelValid ? "flex-[1.4]" : "flex-1 border-r border-white/10"
          }`}
          style={{ backgroundColor: "#8F6526" }}
        >
          無料見積もり
        </Link>

        {/* Secondary CTA — 法人相談 */}
        <Link
          href={contactHref("business")}
          className="flex-[0.8] flex items-center justify-center text-white border-l border-white/10 transition-colors text-[13px]"
        >
          法人相談
        </Link>
      </div>
    </div>
  );
}
