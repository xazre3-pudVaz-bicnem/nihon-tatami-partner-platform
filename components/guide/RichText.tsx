import { Fragment } from "react";
import Link from "next/link";
import { keepAmounts } from "@/components/ui/amounts";
import Phrase from "@/components/ui/Phrase";
import { splitLinks } from "@/lib/guide";

/** すぐ後ろに、行の頭に来てはいけない記号が続く */
const CLOSER = /^[、。，．）」』】〕：；！？]/;

/**
 * 文の中の [文字](リンク) を、リンクにして出す。https から始まるものは別の画面で開く。金額は、途中で折り返さない。
 * リンクの文字は文節で折り返すが、すぐ後ろに「）」「、」などが続くときは、ふつうの文字のまま出す
 * （折り返しの決まりが切り替わる境目で、Safari が「…直す手順／）」のように、記号だけを次の行に送るため）
 */
export default function RichText({ children }: { children: string }) {
  const parts = splitLinks(children);
  if (parts.length === 1 && typeof parts[0] === "string") return <>{keepAmounts(children)}</>;
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") return <Fragment key={i}>{keepAmounts(part)}</Fragment>;
        const next = parts[i + 1];
        const label = typeof next === "string" && CLOSER.test(next) ? part.label : <Phrase>{part.label}</Phrase>;
        const className = "text-ai underline decoration-ai/30 underline-offset-4 transition-colors hover:text-kincya-ink hover:decoration-current";
        return part.href.startsWith("http") ? (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className={className}>
            {label}
          </a>
        ) : (
          <Link key={i} href={part.href} className={className}>
            {label}
          </Link>
        );
      })}
    </>
  );
}
