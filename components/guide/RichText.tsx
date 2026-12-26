import { Fragment } from "react";
import Link from "next/link";
import { keepAmounts } from "@/components/ui/amounts";
import Phrase from "@/components/ui/Phrase";
import { splitLinks } from "@/lib/guide";

/** 文の中の [文字](リンク) を、リンクにして出す。https から始まるものは別の画面で開く。金額は、途中で折り返さない */
export default function RichText({ children }: { children: string }) {
  const parts = splitLinks(children);
  if (parts.length === 1 && typeof parts[0] === "string") return <>{keepAmounts(children)}</>;
  return (
    <>
      {parts.map((part, i) => {
        if (typeof part === "string") return <Fragment key={i}>{keepAmounts(part)}</Fragment>;
        const className = "text-ai underline decoration-ai/30 underline-offset-4 transition-colors hover:text-kincya-ink hover:decoration-current";
        return part.href.startsWith("http") ? (
          <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className={className}>
            <Phrase>{part.label}</Phrase>
          </a>
        ) : (
          <Link key={i} href={part.href} className={className}>
            <Phrase>{part.label}</Phrase>
          </Link>
        );
      })}
    </>
  );
}
