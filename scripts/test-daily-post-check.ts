/**
 * 自動投稿の記事の、事実と言葉の検査（lib/daily-post-check.ts）の試験。
 *   npx tsx scripts/test-daily-post-check.ts
 * 外部に何も送らない。確かめること：
 *   1. 使わない表現（文字化け・旧店名・埼玉・定型文・誇大・金額・公的な制度・実績・保証・お客様の声・施工した話）を止める
 *   2. 一般の助言や、紛らわしいが問題のない書き方は止めない（止めすぎると投稿が止まる）
 *   3. リンクは決めたページだけ。決めたページは、どれもサイトに実在する（app/ のページと data/ の slug）
 *   4. 10月までの記事 80 本で、止まる記事の数と理由（SHOW=1 で一覧）
 *   5. 記事を書く依頼に、地域の事実・つなぐページ・要点が入る
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { MATERIALS } from "../data/materials";
import { PROBLEMS } from "../data/problems";
import { PURPOSE_PAGES } from "../data/purpose";
import { readLocalPosts } from "../lib/blog";
import { AREA_FACTS, TOPICS, articleRequest } from "../lib/daily-post";
import { INTERNAL_LINKS, SITE_ORIGIN, factProblems, internalPath, linksIn } from "../lib/daily-post-check";

const NG: [string, RegExp][] = [
  // 10月までの生成スクリプトの品質チェック
  ["い草のпримерな香り", /キリル文字/],
  ["畳의香り", /ハングル/],
  ["部屋が潮湿になる", /中国語/],
  ["日本畳パートナーズへ", /旧店名/],
  ["埼玉畳店にご相談ください", /埼玉/],
  ["本記事では畳の手入れを説明します", /定型文/],
  ["いかがでしたか", /定型文/],
  ["表替え（ひょうがえ）とは", /誤ルビ/],
  ["い grassの香り", /英字/],
  ["琉lucy畳", /英字/],
  ["葛飾区で最安値の畳店", /誇大/],
  ["地域一番の仕上がり", /誇大/],
  ["No.1の技術", /誇大/],
  ["激安で張り替え", /誇大/],
  ["必ず即日で伺います", /誇大/],
  ["品質をお約束します", /誇大/],
  // README の禁止表現・サイトの事実の決まり
  ["絶対にカビません", /断定/],
  ["100%落ちます", /断定/],
  ["表替えは1枚5,000円から", /金額/],
  ["8,000〜15,000円が目安", /金額/],
  ["3万円ほど", /金額/],
  ["数千円で済みます", /金額/],
  ["¥4,800です", /金額/],
  ["葛飾区の補助金が使えます", /公的な制度/],
  ["国土交通省のガイドラインでは", /公的な制度/],
  ["民法で決まっています", /公的な制度/],
  ["調査によると7割の人が", /公的な制度/],
  ["施工実績多数の職人", /実績/],
  ["豊富な実績があります", /実績/],
  ["葛飾畳店では、旅館の畳工事に多くの実績があります", /自社の話/],
  ["当店は一級の資格を持っています", /自社の話/],
  ["創業50年の老舗です", /創業/],
  ["30年の経験を持つ職人", /創業/],
  ["畳製作技能士が伺います", /資格/],
  ["仕上がりを保証します", /保証/],
  ["1年保証付きです", /保証/],
  ["満足度98", /満足度/],
  ["お客様の声をご紹介します", /お客様の声/],
  ["お客様からは「きれいになった」と喜んでいただきました", /お客様の声/],
  ["とのお声をいただきました", /お客様の声/],
  ["先日、亀有のお宅で", /実際に施工した話/],
  ["ご依頼いただいた和室です", /実際に施工した話/],
  ["6畳を施工いたしました", /実際に施工した話/],
  // リンク
  ["[補助制度](https://www.example.com/)", /決めたページ以外/],
  ["[料金](https://www.tatami-partners.jp/no-such-page)", /決めたページ以外/],
  ["[似た名前](https://www.tatami-partners.jp.example.com/price)", /決めたページ以外/],
  ["くわしくは https://example.com/a へ", /決めたページ以外/],
  ["[電話](tel:0300000000)", /決めたページ以外/],
];

const OK = [
  "畳の芯は「畳床（わら床・ボード床など）」と呼ばれます。",
  "関東間は約176×88cm、中京間は約182×91cmが目安です。厚みは数mmから55mm程度まであります。",
  "業者を選ぶときは、保証の内容と、これまでの施工例の写真を確かめましょう。",
  "費用は、枚数・畳表の素材・畳床の状態で変わります。[料金の目安](https://www.tatami-partners.jp/price)をご覧ください。",
  "気になるときは、[お問い合わせ](https://www.tatami-partners.jp/contact#form)から葛飾畳店にご相談ください。お気軽にお声がけください。",
  "[畳のカビ](/needs/mold)と[お手入れ](/guide/tatami-maintenance/)も読んでみてください。",
  "襖の外し方は、DIYに慣れていない人には難しいことがあります。",
  "10円玉くらいの焦げ跡なら、何cmあるかを測っておきます。",
  "円形のシミは、鉢の底の水が原因かもしれません。",
  "以前に頼んだ業者があれば、同じ畳表かを聞いてみましょう。",
  "湿度の高い日は、窓を開けずに除湿機を使います。絶対湿度の話ではなく、部屋の相対湿度を見ます。",
  "必ず乾いた布で仕上げます。",
  "お客様を迎える前に、客間の畳を確かめます。",
  "お客様から見える場所の畳を先に替える考え方もあります。",
];

/** サイトに実在するページか */
function pageExists(p: string): boolean {
  const app = path.join(process.cwd(), "app");
  if (fs.existsSync(path.join(app, p, "page.tsx"))) return true;
  const [, dir, slug] = p.match(/^\/([a-z-]+)\/([a-z-]+)$/) ?? [];
  if (dir === "problems") return PROBLEMS.some((x) => x.slug === slug);
  if (dir === "purpose") return PURPOSE_PAGES.some((x) => x.slug === slug);
  if (dir === "materials") return MATERIALS.some((x) => x.slug === slug);
  return false;
}

function main() {
  const results: string[] = [];
  const ok = (name: string) => results.push(`✓ ${name}`);

  for (const [text, why] of NG) assert.match(factProblems(text).join("／"), why, `止まるはず：${text}`);
  ok(`使わない表現 ${NG.length} 例を止める`);
  for (const text of OK) assert.deepEqual(factProblems(text), [], `止めないはず：${text}`);
  ok(`問題のない書き方 ${OK.length} 例は止めない`);

  const missing = Object.keys(INTERNAL_LINKS).filter((p) => !pageExists(p));
  assert.deepEqual(missing, [], "つなぐページは全部ある");
  assert.equal(internalPath(`${SITE_ORIGIN}/price/`), "/price");
  assert.equal(internalPath(`${SITE_ORIGIN}`), "/");
  assert.equal(internalPath("//evil.example/price"), null);
  assert.deepEqual(linksIn("[a](/price) と https://www.tatami-partners.jp/contact。"), ["/price", "https://www.tatami-partners.jp/contact"]);
  ok(`つなぐページ ${Object.keys(INTERNAL_LINKS).length} 件は全部サイトにある`);

  const posts = readLocalPosts();
  const flagged = posts.map((p) => ({ slug: p.slug, problems: factProblems(p.content) })).filter((x) => x.problems.length > 0);
  if (process.env.SHOW) for (const f of flagged) console.log(f.slug, "：", f.problems.join("／").slice(0, 200));
  assert.ok(flagged.length < posts.length / 3, `10月までの記事の大半は通る（止まる ${flagged.length}／${posts.length}）`);
  ok(`10月までの記事 ${posts.length} 本のうち、いまの規則で止まるのは ${flagged.length} 本（金額・制度の名前など。公開済みの記事は変えない）`);

  for (const t of TOPICS) {
    const { next } = articleRequest(t);
    const system = String(next.system);
    const user = String(next.messages[0].content);
    assert.ok(system.includes(AREA_FACTS) && system.includes("葛飾畳店"));
    assert.ok(t.links!.every((p) => system.includes(`${SITE_ORIGIN}${p}`)), t.slug);
    assert.ok(user.includes(t.title) && user.includes(t.points!) && user.includes(t.searchIntent!) && user.includes(t.tags[0]), t.slug);
  }
  ok(`記事を書く依頼に、地域の事実・つなぐページ・検索意図・要点が入る（${TOPICS.length} テーマ）`);

  console.log(results.join("\n"));
  console.log(`\n${results.length} 件の試験に合格しました。`);
}

main();
