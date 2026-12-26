"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { GA_ID, track } from "@/lib/analytics";
import { SITE_URL } from "@/lib/site";

/** GA4 のタグと、電話・メール・お問い合わせへのリンクのクリックの計測。測定 ID があり、本番のドメインで開いたときだけ動く */
export default function Analytics() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(GA_ID) || location.hostname !== new URL(SITE_URL).hostname) return;
    const id = requestAnimationFrame(() => setOn(true));
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a");
      const href = link?.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("tel_click", { page: location.pathname });
      else if (href.startsWith("mailto:")) track("mail_click", { page: location.pathname });
      else if (href.startsWith("/contact")) track("contact_cta_click", { page: location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(id);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!on) return null;
  return (
    <>
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    </>
  );
}
