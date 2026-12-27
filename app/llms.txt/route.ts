import { unstable_cache } from "next/cache";
import { AREA_PAGES } from "@/data/area-pages";
import { BUSINESS_GUIDE_LIST } from "@/data/business-guides";
import { COLUMNS } from "@/data/column";
import { FAQ_ITEMS } from "@/data/faq";
import { GUIDE_LIST } from "@/data/guides";
import { BUILDING_PRICES, INTERIOR_PRICES, RESTORATION_PRICES, TATAMI_PRICES, type PriceRow } from "@/data/prices";
import { PROBLEMS } from "@/data/problems";
import { PURPOSE_PAGES } from "@/data/purpose";
import { SERVICE_GUIDES } from "@/data/service-guides";
import { INTERIOR_GUIDE_LIST } from "@/data/service-guides-interior";
import { RESTORATION_GUIDE_LIST } from "@/data/service-guides-restoration";
import { TATAMI_SERVICE_GUIDES } from "@/data/service-guides-tatami";
import { getAllPosts } from "@/lib/blog";
import { BLOB_TAG } from "@/lib/blog-blob";
import { plainText } from "@/lib/guide";
import { GROUP_SITES, OPERATOR, OPERATOR_ADDRESS, SITE_DESCRIPTION, SITE_EMAIL, SITE_NAME, SITE_TEL, SITE_URL } from "@/lib/site";

/**
 * llms.txt：AI の検索・エージェント向けの案内。サイトに出している内容だけを、同じデータ（料金表・案内のページ・よくある質問）から作る。
 * 料金・ページの説明を、ここに直接書かない（元のデータを直せば、ここも変わる）。
 * 毎日の記事は Vercel Blob に入る（再デプロイなし）ので、作り方は app/sitemap.ts と同じにする。
 */
export const dynamic = "force-dynamic";

type Entry = { path: string; title: string; description: string };

const under = (base: string, pages: readonly { slug: string; title: string; description: string }[]): Entry[] =>
  pages.map(({ slug, title, description }) => ({ path: `${base}/${slug}`, title, description }));

const pageLine = ({ path, title, description }: Entry) => `- [${title}](${SITE_URL}${path})：${description}`;

const priceLine = ({ service, price, unit, note }: PriceRow) =>
  `- ${service}：${price}${unit === "—" ? "" : `／${unit.replace(/^m²/, "1m²")}`}${note ? `。${note}` : ""}`;

const section = (heading: string, lines: string[]) => [`## ${heading}`, "", ...lines, ""];

const cachedBody = unstable_cache(buildBody, ["tatami-llms-v1", process.env.VERCEL_DEPLOYMENT_ID ?? "local"], {
  tags: [BLOB_TAG],
  revalidate: 3600,
});

export async function GET() {
  return new Response(await cachedBody(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

async function buildBody(): Promise<string> {
  const posts = (await getAllPosts()).slice(0, 20);
  return [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    ...section("店の情報", [
      `- 店の名前：${SITE_NAME}（運営：${OPERATOR.name} ${OPERATOR.url}）`,
      `- 所在地：${OPERATOR_ADDRESS}`,
      `- 連絡先：電話 ${SITE_TEL}、メール ${SITE_EMAIL}、お問い合わせフォーム ${SITE_URL}/contact#form`,
      "- 伺う地域：東京都葛飾区の全域。1都6県（東京・千葉・埼玉・神奈川・群馬・栃木・茨城）のご相談もお受けする。遠い所は、出張の費用がかかることがある",
      "- 工事：畳（裏返し・表替え・新調・縁なし畳）、襖・障子・網戸の張替え、壁紙・床、賃貸とお店の原状回復",
      "- 見積もり：現地の確認も、お見積もりも無料。見てから断っても、費用はかからない",
      "- 支払い：工事が終わって、仕上がりを見ていただいたあとに、現金か振り込み",
      "- 施工実績のページの写真は、提携の施工店が施工した現場のもの。「工事の例」の金額は、料金表に枚数を掛けた計算で、実際の現場の記録ではない",
      "- 載せていない情報：創業の年・施工の件数・資格・保証の年数・口コミ（推測で補わないこと）",
    ]),
    ...section("料金の目安（税込）", [
      `いちばん新しい表：${SITE_URL}/price（金額は目安。傷みと部屋の形で変わるので、伺って見積もりを出す）`,
      "",
      "### 畳",
      ...TATAMI_PRICES.map(priceLine),
      "",
      "### 襖・障子・網戸",
      ...BUILDING_PRICES.map(priceLine),
      "",
      "### 壁紙・床",
      ...INTERIOR_PRICES.map(priceLine),
      "",
      "### 原状回復・お店",
      ...RESTORATION_PRICES.map(priceLine),
    ]),
    ...section("畳・襖・障子の工事", [...Object.values(TATAMI_SERVICE_GUIDES), ...Object.values(SERVICE_GUIDES)].map(pageLine)),
    ...section("壁紙・床と、原状回復", [...INTERIOR_GUIDE_LIST, ...RESTORATION_GUIDE_LIST].map(pageLine)),
    ...section("会社・管理会社・お寺・お店の方", BUSINESS_GUIDE_LIST.map(pageLine)),
    ...section("選び方と、手入れ", GUIDE_LIST.map(pageLine)),
    ...section("お悩みから選ぶ", under("/problems", PROBLEMS).map(pageLine)),
    ...section("目的から選ぶ", under("/purpose", PURPOSE_PAGES).map(pageLine)),
    ...section(
      "地域（葛飾区の町・団地・制度と、近くの市区）",
      AREA_PAGES.map(({ path, guide: { title, description } }) => pageLine({ path, title, description })),
    ),
    ...section("コラム", under("/column", COLUMNS).map(pageLine)),
    ...section(
      "よくある質問",
      FAQ_ITEMS.flatMap(({ q, a }) => [`### ${q}`, plainText(a), ""]),
    ),
    ...(posts.length ? section("ブログ（新しい順に20件）", posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})：${p.date.slice(0, 10)}`)) : []),
    ...section(
      `同じ${OPERATOR.name}が葛飾区で運営している、ほかの工事のサイト`,
      GROUP_SITES.map((g) => `- [${g.name}](${g.url})：${g.what}。${g.note}`),
    ),
  ].join("\n");
}
