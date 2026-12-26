import type { Guide } from "@/lib/guide";
import { TATAMI_PROBLEMS } from "@/data/problems-tatami";
import { FITTING_PROBLEMS } from "@/data/problems-fittings";

/** お悩みのページ（/problems/*）。中身は problems-tatami.ts（畳）と problems-fittings.ts（襖・障子・壁紙・床） */
export type Problem = Guide & {
  category: "tatami" | "fusuma" | "shoji" | "interior";
  /** 一覧に出す1文 */
  summary: string;
};

export const PROBLEMS: Problem[] = [...TATAMI_PROBLEMS, ...FITTING_PROBLEMS];

export const PROBLEM_CATEGORIES: { value: Problem["category"]; label: string }[] = [
  { value: "tatami", label: "畳" },
  { value: "fusuma", label: "襖" },
  { value: "shoji", label: "障子" },
  { value: "interior", label: "壁紙・床" },
];

export function getProblem(slug: string): Problem | undefined {
  return PROBLEMS.find((p) => p.slug === slug);
}
