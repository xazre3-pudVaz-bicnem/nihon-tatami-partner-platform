import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-kiji relative overflow-hidden">
      <div className="absolute inset-0 tatami-bg opacity-30" aria-hidden="true" />
      <div className="relative text-center px-6 max-w-lg mx-auto">
        <p className="text-[80px] sm:text-[120px] text-sumi/10 leading-none select-none" style={{ fontFamily: "var(--font-serif)" }}>
          404
        </p>
        <h1 className="text-2xl sm:text-3xl text-sumi mb-4 -mt-4" style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}>
          ページが見つかりません
        </h1>
        <p className="text-sm text-sumi/75 leading-relaxed mb-10">
          お探しのページは、ほかのページにまとめたか、アドレスが変わったのかもしれません。
          下からお選びください。
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10">
          {[
            { label: "畳の張替え", href: "/services/tatami" },
            { label: "襖・障子・網戸", href: "/services/fusuma-shoji-amido" },
            { label: "お悩みから選ぶ", href: "/problems" },
            { label: "料金の目安", href: "/price" },
            { label: "葛飾区の町", href: "/area/katsushika" },
            { label: "お問い合わせ", href: "/contact#form" },
          ].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="border border-border bg-white text-sm text-sumi py-3.5 px-2 text-center hover:border-kincya hover:text-kincya-ink transition-colors duration-200"
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {l.label}
            </Link>
          ))}
        </div>
        <Link
          href="/"
          className="inline-block bg-sumi text-white text-sm px-10 py-3.5 tracking-wider hover:bg-sumi/80 transition-colors duration-300"
        >
          トップへ戻る
        </Link>
      </div>
    </div>
  );
}
