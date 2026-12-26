import type { ReactNode } from "react";

/** 金額（「48,000円〜」「100万円」）。桁の区切りや、数字と「円」の間で折り返すと、読み違えるため */
const AMOUNT = /(\d[\d,.]*万?円〜?)/;

/** 文の中の金額だけを、途中で折り返さない塊にする */
export function keepAmounts(text: string): ReactNode {
  if (!AMOUNT.test(text)) return text;
  // かっこ付きで分けると、奇数番目が金額になる
  return text.split(AMOUNT).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
