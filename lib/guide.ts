import type { ContactTopicId } from "@/lib/contact-fields";
import { ALL_PRICES, yenFrom, type PriceRow } from "@/data/prices";

/**
 * 案内のページ（お悩み・目的・コラム・選び方・葛飾区の制度・襖と障子の工事）が使う文章の形。
 * 表示は components/guide/、ページの枠は components/templates/GuidePageTemplate.tsx。
 *
 * 文の中のリンクは [表示する文字](/path) と書く（components/guide/RichText.tsx）。
 */
export type GuideTable = { head: string[]; rows: string[][] };

export type GuideSection = {
  heading: string;
  body?: string[];
  /** 順番のある手順（1. 2. 3. と番号を付ける） */
  steps?: string[];
  list?: string[];
  table?: GuideTable;
  /** 手順・一覧・表の後に置く文 */
  after?: string[];
};

/** data/prices.ts の行の名前と、その工事が向くとき。金額はここに書かない */
export type GuidePrice = { row: string; when: string };

export type GuideSource = { label: string; url: string };

export type GuideLink = { label: string; href: string };

export type Guide = {
  slug: string;
  /** h1・パンくず・一覧に出す短い名前 */
  title: string;
  /** 検索結果に出す題名（店名は自動で付ける） */
  metaTitle: string;
  /** 120文字以内 */
  description: string;
  /** 先に答え（2つか3つの文章） */
  answer: string[];
  sections: GuideSection[];
  prices?: GuidePrice[];
  priceNote?: string;
  /** 工事のページ：費用を本文より先に出し、構造化データを Service にする */
  pricesFirst?: boolean;
  /** 地域のページ：構造化データの対応エリアに入れる場所（「東京都葛飾区亀有」など）。書かないと、サイト全体の対応エリア */
  place?: string;
  faqs: { q: string; a: string }[];
  sources?: GuideSource[];
  contactTopic: ContactTopicId;
  /** caption を書かないと「写真はイメージです」と出る。実際の現場の写真を使うときだけ書く */
  image: { src: string; alt: string; caption?: string };
  relatedServices: GuideLink[];
  relatedPages: GuideLink[];
  publishedAt: string;
  updatedAt: string;
};

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

/** [文字](リンク) を、文字だけにする（構造化データ・説明文に使う） */
export function plainText(text: string): string {
  return text.replace(LINK, "$1");
}

/** 文を、文字とリンクの並びに分ける */
export function splitLinks(text: string): (string | GuideLink)[] {
  const out: (string | GuideLink)[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ label: m[1], href: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/**
 * まとめて頼んだときの目安に使う数。
 * 畳は6畳の部屋（縁なしの半畳は12枚）、襖と障子は4枚、壁紙は6畳の部屋の壁（江戸間 3.52m×2.64m・天井の高さ2.4mで約30m²。
 * 窓や戸を引く前）、床は6畳（約9.3m²）で計算する。
 * 琉球畳（七島い草）は、1枚が1畳か半畳かを運営者に確かめるまで、部屋の金額を出さない（docs/TODO.md）
 */
function bundleOf(row: PriceRow): { label: string; count: number } | null {
  if (/^縁なし畳.*半畳/.test(row.service)) return { label: "6畳（半畳12枚）", count: 12 };
  if (/^畳 /.test(row.service)) return { label: "6畳の部屋", count: 6 };
  if (/^(ふすま|障子|網戸)/.test(row.service)) return { label: "4枚", count: 4 };
  if (/^クロス.*壁/.test(row.service) || /^機能性クロス/.test(row.service)) return { label: "6畳の壁（約30m²）", count: 30 };
  if (/^(フローリング|クッションフロア|フロアタイル)/.test(row.service)) return { label: "6畳の床（約9.3m²）", count: 9.3 };
  return null;
}

export type GuidePriceLine = { service: string; unitPrice: string; yen: number | null; unit: string; bundle: string | null; bundleLabel: string | null; when: string };

/** 料金表の行。名前が料金表と合わないと、ビルドで止まる */
function rowOf(service: string): PriceRow {
  const found = ALL_PRICES.find((p) => p.service === service);
  if (!found) throw new Error(`料金表（data/prices.ts）に無い行です: ${service}`);
  return found;
}

/** 表の中に置く1枚の費用（「5,500円〜」）。文章に金額を書き写さないために使う */
export function unitPrice(service: string): string {
  return rowOf(service).price;
}

/** 枚数を掛けた費用（「33,000円〜」）。表の中に、部屋の広さごとの費用を並べるときに使う */
export function countPrice(service: string, count: number): string {
  const yen = yenFrom(rowOf(service));
  if (yen === null) throw new Error(`金額の無い行です: ${service}`);
  return `${Math.round(yen * count).toLocaleString("ja-JP")}円〜`;
}

/** 何種類かの工事を足した費用。[料金表の行の名前, 数] を並べる（「77,000円〜」） */
export function sumPrice(parts: readonly (readonly [string, number])[]): string {
  const total = parts.reduce((sum, [service, count]) => {
    const yen = yenFrom(rowOf(service));
    if (yen === null) throw new Error(`金額の無い行です: ${service}`);
    return sum + yen * count;
  }, 0);
  return `${Math.round(total).toLocaleString("ja-JP")}円〜`;
}

/** 6畳（6枚）にしたときの費用 */
export function sixMatPrice(service: string): string {
  return countPrice(service, 6);
}

export function priceLines(prices: GuidePrice[]): GuidePriceLine[] {
  return prices.map(({ row, when }) => {
    const found = rowOf(row);
    const yen = yenFrom(found);
    const bundle = yen === null ? null : bundleOf(found);
    return {
      service: found.service,
      unitPrice: found.price,
      yen,
      unit: yen === null ? "" : found.unit.replace("（税込）", "").replace("m²", "1m²"),
      bundle: bundle && yen !== null ? `${(yen * bundle.count).toLocaleString("ja-JP")}円〜` : null,
      bundleLabel: bundle?.label ?? null,
      when,
    };
  });
}
