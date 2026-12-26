import type { Guide } from "@/lib/guide";
import { OTHER_COLUMNS } from "@/data/columns-other";
import { TATAMI_COLUMNS } from "@/data/columns-tatami";

/**
 * コラム（/column/*）。1つの検索意図に1ページ。
 * 工事・お悩み・目的のページと重なるコラムは、そちらにまとめて転送している（lib/merged-pages.ts）
 */
export type ColumnGroup = "tatami" | "order" | "fittings" | "living";

export type Column = Guide & {
  group: ColumnGroup;
  /** 一覧のカードに出す1文 */
  summary: string;
};

export const COLUMN_GROUPS: { id: ColumnGroup; label: string }[] = [
  { id: "tatami", label: "畳の寿命・大きさ・くらべ方" },
  { id: "order", label: "頼み方・賃貸・処分" },
  { id: "living", label: "住まい方で選ぶ" },
  { id: "fittings", label: "襖・障子・網戸" },
];

export const COLUMNS: Column[] = [...TATAMI_COLUMNS, ...OTHER_COLUMNS];

export function getColumn(slug: string): Column | undefined {
  return COLUMNS.find((c) => c.slug === slug);
}
