import RichText from "@/components/guide/RichText";
import Phrase from "@/components/ui/Phrase";
import type { GuideTable as Table } from "@/lib/guide";

/** 数と単位だけの短い枠（「2,315戸」「1,100円〜」）は、途中で折り返さない */
const isFigure = (cell: string) => cell.length <= 12 && /^[\d,.〜～年度戸棟円畳枚件km²]+$/.test(cell);

/** 枠の中身。短い枠は、語の途中で折り返さない */
function Cell({ children }: { children: string }) {
  return children.includes("](") || children.length > 24 ? <RichText>{children}</RichText> : <Phrase>{children}</Phrase>;
}

/**
 * 案内の表。スマホでは、1行ずつの札にして、横に切れないようにする。列が3つより多い表は、札の中で項目名と中身を横に並べて短くする。
 * 札にしても読み上げで表とわかるように、role を付けてある
 */
export default function GuideTable({ table, caption }: { table: Table; caption: string }) {
  const columns = table.head.length;
  const firstWidth = columns > 4 ? "sm:w-[16%]" : columns > 3 ? "sm:w-[22%]" : "sm:w-[30%]";
  const wide = columns > 2;
  return (
    <table role="table" className="w-full text-left text-[15px] max-sm:block">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="max-sm:sr-only">
        <tr role="row" className="border-b border-sumi/25">
          {table.head.map((h) => (
            <th key={h} role="columnheader" scope="col" className="py-3 pr-4 align-bottom text-xs font-normal leading-snug tracking-wide text-sumi/65">
              <Phrase>{h}</Phrase>
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block max-sm:space-y-2.5">
        {table.rows.map((row) => (
          <tr key={row[0]} role="row" className="align-top max-sm:block max-sm:border max-sm:border-border max-sm:bg-white max-sm:px-4 max-sm:py-3.5 sm:border-b sm:border-border">
            {row.map((cell, i) =>
              i === 0 ? (
                <th key={i} role="rowheader" scope="row" className={`font-medium leading-relaxed text-sumi max-sm:block sm:py-4 sm:pr-5 ${firstWidth}`}>
                  <Cell>{cell}</Cell>
                </th>
              ) : (
                <td
                  key={i}
                  role="cell"
                  className={`leading-relaxed text-sumi/80 sm:py-4 sm:pr-5 sm:last:pr-0 ${wide ? "max-sm:mt-1.5 max-sm:grid max-sm:grid-cols-[5.5rem_1fr] max-sm:gap-x-3" : "max-sm:mt-1.5 max-sm:block"}`}
                >
                  <span className={`block text-xs text-sumi/65 sm:hidden ${wide ? "pt-[0.3em] leading-snug" : "mb-0.5"}`}>
                    <Phrase>{table.head[i]}</Phrase>
                  </span>
                  <span className={isFigure(cell) ? "whitespace-nowrap tabular-nums" : "min-w-0"}>
                    <Cell>{cell}</Cell>
                  </span>
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
