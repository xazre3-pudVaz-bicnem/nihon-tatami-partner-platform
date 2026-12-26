import { ALL_PRICES, yenFrom } from "@/data/prices";
import type { ContactTopicId } from "@/lib/contact-fields";
import type { GuideLink } from "@/lib/guide";

/**
 * 工事の例。料金表（data/prices.ts）の金額に、枚数を掛けて出す。実際の現場の記録ではない。
 * 実際の現場の写真は data/partner-works.ts。この2つを混ぜない（「施工事例」と呼ばない）。
 * 金額はここに書かない。row は料金表の行の名前、count は枚数か面積
 */
export type WorkExampleLine = { row: string; count: number; unit: string };

export type WorkExample = {
  id: string;
  title: string;
  /** どんな部屋・どんなときの例か */
  when: string;
  lines: WorkExampleLine[];
  link: GuideLink;
  topic: ContactTopicId;
};

export type WorkExampleGroup = { id: string; heading: string; examples: WorkExample[] };

const OMOTEGAE = "畳 表替え（国産い草・機械すき）";

export const WORK_EXAMPLE_GROUPS: WorkExampleGroup[] = [
  {
    id: "home",
    heading: "住まいの和室",
    examples: [
      {
        id: "omotegae-6",
        title: "6畳の和室の、表替え",
        when: "日に焼けて、ささくれが服に付く。踏んでも沈まない部屋",
        lines: [{ row: OMOTEGAE, count: 6, unit: "枚" }],
        link: { label: "表替えのくわしい説明", href: "/services/tatami-omotegae" },
        topic: "omotegae",
      },
      {
        id: "uragaeshi-6",
        title: "6畳の和室の、裏返し",
        when: "新しくしてから2〜3年。表だけが少し焼けた部屋",
        lines: [{ row: "畳 裏返し", count: 6, unit: "枚" }],
        link: { label: "裏返しのくわしい説明", href: "/services/tatami-uragaeshi" },
        topic: "omotegae",
      },
      {
        id: "washitsu-all",
        title: "畳・襖・障子を、まとめて",
        when: "法事や来客の前に、和室をひととおり新しくしたい",
        lines: [
          { row: OMOTEGAE, count: 6, unit: "枚" },
          { row: "ふすま張替え（量産紙）", count: 4, unit: "枚" },
          { row: "障子張替え（普通紙）", count: 4, unit: "枚" },
        ],
        link: { label: "来客の前に、和室を整える順番", href: "/purpose/before-ceremony" },
        topic: "omotegae",
      },
      {
        id: "washi-6",
        title: "6畳を、和紙の畳に",
        when: "日焼けの色むらや、こぼした跡が気になる。小さな子どもがいる",
        lines: [{ row: "畳 表替え（和紙畳）", count: 6, unit: "枚" }],
        link: { label: "和紙の畳のくわしい説明", href: "/services/washi-tatami" },
        topic: "omotegae",
      },
      {
        id: "herinashi-12",
        title: "6畳を、縁なしの半畳12枚に",
        when: "縁のある畳から、市松に見える畳に替えたい",
        lines: [{ row: "縁なし畳（和紙・半畳）", count: 12, unit: "枚" }],
        link: { label: "縁なし畳のくわしい説明", href: "/services/herinashi-tatami" },
        topic: "herinashi",
      },
      {
        id: "shinchou-6",
        title: "6畳の畳を、床から作り替える",
        when: "踏むと沈む、すき間があく、水をかぶった",
        lines: [{ row: "畳 新調（建材床・国産い草）", count: 6, unit: "枚" }],
        link: { label: "新調のくわしい説明", href: "/services/tatami-shinchou" },
        topic: "shinchou",
      },
    ],
  },
  {
    id: "rental",
    heading: "貸す部屋の、退去のあと",
    examples: [
      {
        id: "rental-washitsu",
        title: "6畳の和室を、次の募集の前に",
        when: "畳・襖・壁紙を、費用を抑えて新しくする",
        lines: [
          { row: "畳 表替え（中国産い草）", count: 6, unit: "枚" },
          { row: "ふすま張替え（量産紙）", count: 4, unit: "枚" },
          { row: "クロス張替え（壁・量産）", count: 30, unit: "m²" },
        ],
        link: { label: "賃貸の原状回復", href: "/restoration/rental" },
        topic: "restoration",
      },
      {
        id: "rental-pet",
        title: "和室を、拭ける畳に替える",
        when: "ペットと入居できる部屋にして、次の募集をする",
        lines: [{ row: "畳 表替え（樹脂畳）", count: 6, unit: "枚" }],
        link: { label: "空室が続く部屋の、和室を直す", href: "/business/vacancy-measures" },
        topic: "restoration",
      },
      {
        id: "rental-1r",
        title: "1Rの原状回復を、一式で",
        when: "畳・壁紙・床の傷みを、まとめて直す",
        lines: [{ row: "賃貸退去後の原状回復（1R・畳含む）", count: 1, unit: "式" }],
        link: { label: "賃貸の原状回復", href: "/restoration/rental" },
        topic: "restoration",
      },
      {
        id: "rental-2dk",
        title: "2DK（和室が2部屋）の原状回復を、一式で",
        when: "畳・襖・障子・壁紙を、まとめて直す",
        lines: [{ row: "賃貸退去後の原状回復（2DK・畳2室）", count: 1, unit: "式" }],
        link: { label: "管理会社・オーナーの方へ", href: "/business/real-estate" },
        topic: "restoration",
      },
    ],
  },
  {
    id: "business",
    heading: "旅館・お寺・お店",
    examples: [
      {
        id: "ryokan-10",
        title: "旅館の客室（10畳）の、表替え",
        when: "予約の入っていない日に、1部屋ずつ替える",
        lines: [{ row: OMOTEGAE, count: 10, unit: "枚" }],
        link: { label: "旅館・ホテルの客室", href: "/business/ryokan" },
        topic: "facility",
      },
      {
        id: "temple-30",
        title: "お寺の30畳の広間を、手刈りの国産い草で",
        when: "法要の日から逆に数えて、日にちを決める",
        lines: [{ row: "畳 表替え（国産い草・手刈り）", count: 30, unit: "枚" }],
        link: { label: "寺院・神社の畳", href: "/business/temple-shrine" },
        topic: "facility",
      },
      {
        id: "store-koagari",
        title: "お店の小上がり（4畳）を、拭ける畳に",
        when: "こぼれた物を拭き取れる、樹脂の縁なしの半畳を8枚",
        lines: [{ row: "縁なし畳（樹脂・半畳）", count: 8, unit: "枚" }],
        link: { label: "店舗の和室・小上がり", href: "/business/store" },
        topic: "business",
      },
    ],
  },
];

const EXAMPLES = WORK_EXAMPLE_GROUPS.flatMap((g) => g.examples);

/** 名前で選ぶ（トップ・料金のページに、いくつかだけ出すとき）。無い名前はビルドで止まる */
export function pickExamples(ids: string[]): WorkExample[] {
  return ids.map((id) => {
    const found = EXAMPLES.find((e) => e.id === id);
    if (!found) throw new Error(`工事の例（data/work-examples.ts）に無い名前です: ${id}`);
    return found;
  });
}

function unitYen(row: string): number {
  const found = ALL_PRICES.find((p) => p.service === row);
  const yen = found ? yenFrom(found) : null;
  if (yen === null) throw new Error(`料金表（data/prices.ts）に金額の無い行です: ${row}`);
  return yen;
}

/** 内訳（「5,500円 × 6枚」）と合計（「33,000円〜」） */
export function exampleCost(example: WorkExample): { lines: { label: string; calc: string }[]; total: string } {
  const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;
  const total = example.lines.reduce((sum, l) => sum + unitYen(l.row) * l.count, 0);
  return {
    lines: example.lines.map((l) => ({
      label: l.row,
      calc: l.unit === "式" ? `${yen(unitYen(l.row))}〜（一式）` : `${yen(unitYen(l.row))} × ${l.count}${l.unit}`,
    })),
    total: `${yen(total)}〜`,
  };
}
