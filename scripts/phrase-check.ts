/**
 * 見出し・題名・質問・リンクの文字の、折り返してよい所（components/ui/Phrase.tsx）を並べて見る。
 *   npx tsx scripts/phrase-check.ts          … 11字より長い文節（幅の狭いスマホの見出しで、途中で折れる）だけを並べる
 *   npx tsx scripts/phrase-check.ts --show   … ぜんぶ並べる
 */
import { phrases } from "../components/ui/Phrase";
import { AREA_PAGES } from "../data/area-pages";
import { BUSINESS_GUIDE_LIST } from "../data/business-guides";
import { COLUMNS } from "../data/column";
import { FAQ_ITEMS } from "../data/faq";
import { GUIDE_LIST } from "../data/guides";
import { HOME_BUSINESS, HOME_READS, HOME_REASONS, HOME_SIGNS } from "../data/home";
import { PROBLEMS } from "../data/problems";
import { PURPOSE_PAGES } from "../data/purpose";
import { SERVICE_GUIDES } from "../data/service-guides";
import { INTERIOR_GUIDE_LIST } from "../data/service-guides-interior";
import { RESTORATION_GUIDE_LIST } from "../data/service-guides-restoration";
import { TATAMI_SERVICE_GUIDES } from "../data/service-guides-tatami";
import { WORK_EXAMPLE_GROUPS } from "../data/work-examples";
import type { Guide } from "../lib/guide";

const guides: Guide[] = [
  ...Object.values(TATAMI_SERVICE_GUIDES),
  ...Object.values(SERVICE_GUIDES),
  ...INTERIOR_GUIDE_LIST,
  ...RESTORATION_GUIDE_LIST,
  ...BUSINESS_GUIDE_LIST,
  ...GUIDE_LIST,
  ...PROBLEMS,
  ...PURPOSE_PAGES,
  ...COLUMNS,
  ...AREA_PAGES.map((page) => page.guide),
];
const texts = new Set([
  ...guides.flatMap((g) => [g.title, ...g.sections.map((s) => s.heading), ...g.faqs.map((f) => f.q), ...[...g.relatedServices, ...g.relatedPages].map((l) => l.label)]),
  ...FAQ_ITEMS.map((f) => f.q),
  ...HOME_SIGNS.flatMap((s) => [s.sign, s.work]),
  ...[...HOME_REASONS, ...HOME_BUSINESS, ...HOME_READS].map((item) => item.title),
  ...WORK_EXAMPLE_GROUPS.flatMap((group) => [group.heading, ...group.examples.map((example) => example.title)]),
]);

const show = process.argv.includes("--show");
let changed = 0;
let long = 0;
for (const text of texts) {
  const parts = phrases(text);
  if (parts.join("") !== text) {
    changed += 1;
    console.log(`× 文字が変わった：${text}`);
  }
  const isLong = parts.some((part) => part.trim().length > 11);
  if (isLong) long += 1;
  if (show || isLong) console.log(parts.join(" | "));
}
console.log(`${texts.size}件。11字より長い文節がある：${long}件。文字が変わった：${changed}件`);
process.exit(changed ? 1 : 0);
