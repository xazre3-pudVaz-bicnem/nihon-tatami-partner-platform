import Image from "next/image";
import Link from "next/link";
import { PARTNER_WORKS } from "@/data/partner-works";

/**
 * 施工実績（data/partner-works.ts）。/works の、施工対応例・施工イメージの一覧の上に出す。
 * 「提携施工店の施工」という札は付けない。提携の施工店の施工であることは、区画の説明文に書く。
 * 見出しの文節区切り（word-break: auto-phrase）は Chrome だけで効くので、Safari でも語の途中で折り返さないよう、
 * かっこ書きと読点のあとをひとまとまり（inline-block）にしている。
 */
export default function PartnerWorks() {
  return (
    <section id="jisseki" aria-labelledby="jisseki-title" className="py-16 bg-shiro border-b border-border scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs text-kincya-ink tracking-[0.3em] mb-2 uppercase">Record</p>
        <h2
          id="jisseki-title"
          className="text-2xl sm:text-3xl text-sumi leading-snug mb-4"
          style={{ fontFamily: "var(--font-serif)", letterSpacing: "0.04em" }}
        >
          施工実績<span className="inline-block">（実際の工事の写真）</span>
        </h2>
        <p className="text-sm text-sumi/70 leading-relaxed max-w-3xl mb-10">
          提携の施工店が施工した現場の写真です。この下の施工対応例・施工イメージとは別に、実際の工事の前と後を載せています。施工した地域と金額は載せていません。
        </p>

        <div className="space-y-10">
          {PARTNER_WORKS.map((w) => (
            <article key={w.id} aria-labelledby={`jisseki-${w.id}`} className="bg-white border border-border p-5 sm:p-8">
              <h3 id={`jisseki-${w.id}`} className="text-lg sm:text-xl text-sumi leading-snug mb-2" style={{ fontFamily: "var(--font-serif)" }}>
                {w.title.split(/(?<=、)/).map((part) => (
                  <span key={part} className="inline-block">
                    {part}
                  </span>
                ))}
              </h3>
              <p className="text-sm text-sumi/70 leading-relaxed mb-6">{w.text}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {(
                  [
                    ["施工前", w.before],
                    ["施工後", w.after],
                  ] as const
                ).map(([label, photo]) => (
                  <figure key={label}>
                    <div className="relative overflow-hidden bg-kiji">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        sizes="(max-width: 639px) 100vw, 50vw"
                        className="w-full h-auto"
                      />
                      <span className="absolute left-0 top-0 bg-sumi text-white text-xs tracking-wider px-3 py-1.5">{label}</span>
                    </div>
                    <figcaption className="mt-3 text-xs text-sumi/60 leading-relaxed">{photo.caption}</figcaption>
                  </figure>
                ))}
              </div>
              {w.related.length > 0 && (
                <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
                  {w.related.map((r) => (
                    <li key={r.href}>
                      <Link href={r.href} className="inline-block py-1 text-sm text-ai hover:underline">
                        {r.label} →
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
