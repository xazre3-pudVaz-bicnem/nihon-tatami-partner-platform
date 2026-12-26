import type { FaqItem } from "@/data/faq";
import RichText from "@/components/guide/RichText";
import Phrase from "@/components/ui/Phrase";

type Props = {
  items: (Pick<FaqItem, "q" | "a"> & { category?: string })[];
  limit?: number;
  /** 最初の1つを開いておく */
  openFirst?: boolean;
};

/**
 * よくある質問。details で開閉する。
 * 答えは、閉じているあいだも HTML に入っている（検索エンジンや AI が読める。前は開くまで HTML に無かった）
 */
export default function FaqSection({ items, limit, openFirst = false }: Props) {
  const displayed = limit ? items.slice(0, limit) : items;

  return (
    <div className="divide-y divide-border">
      {displayed.map((item, i) => (
        <details key={item.q} open={openFirst && i === 0} className="faq-item group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-left">
            <span className="flex items-start gap-3">
              <span aria-hidden="true" className="mt-0.5 shrink-0 text-sm text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
                Q
              </span>
              <span className="text-[15px] leading-relaxed text-sumi transition-colors duration-200 group-hover:text-ai" style={{ fontFamily: "var(--font-serif)" }}>
                <Phrase>{item.q}</Phrase>
              </span>
            </span>
            <span aria-hidden="true" className="mt-1 inline-block shrink-0 text-xs text-sumi/50 transition-transform duration-300 group-open:rotate-45">
              ＋
            </span>
          </summary>
          <div className="flex gap-3 pb-5">
            <span aria-hidden="true" className="mt-0.5 shrink-0 text-sm text-matcha">
              A
            </span>
            <p className="faq-answer whitespace-pre-line text-[15px] leading-[1.9] text-sumi/80">
              <RichText>{item.a}</RichText>
            </p>
          </div>
        </details>
      ))}
    </div>
  );
}
