// 季節の見張りの試験（lib/season-guard.ts）。npx tsx scripts/test-season-guard.ts でも、node --test でも動く
import { test } from "node:test";
import assert from "node:assert/strict";
import { seasonOf, inSeason, windowMonths, fitsUseWindow, seasonPromptLine } from "../lib/season-guard";

test("季節の題名を拾う", () => {
  const cases: [string, number[]][] = [
    ["梅雨どきの体の重さ：湿気が続く日のだるさとのつき合い方", [6, 7]],
    ["夏に畳がべたつく理由", [6, 7, 8]],
    ["加湿器の近くの畳が湿る", [1, 2, 3, 11, 12]],
    ["畳の上のホットカーペット", [1, 2, 3, 11, 12]],
    ["こたつを置く和室の畳", [1, 2, 3, 11, 12]],
    ["春先に黄砂や花粉が墓石に積もったときの掃除", [2, 3, 4, 5]],
    ["秋の川下りで見える紅葉と季節の景色。富良野のリラックスダウンリバーの秋の魅力", [9, 10, 11]],
    ["台風のあとの車は", [8, 9, 10]],
    ["春に車へ張りつく花びらの、落とし方と注意", [3, 4, 5]],
    ["冬の厚着で肩まわりが重く感じるとき：服と体の関係を考える", [1, 2, 12]],
    ["冬場の給湯器の凍結を防ぐ", [1, 2, 12]],
    ["真夏の車内の温度", [7, 8]],
    ["冬休みの過ごし方", [1, 2, 12]],
    ["年末の大掃除で見落としやすい場所", [12]],
    ["新年度の準備", [3, 4]],
    ["夏祭りの日の駐車", [6, 7, 8]],
    ["雪の日の運転", [1, 2, 3, 12]],
    ["肌寒い秋の夜", [3, 4, 5, 9, 10, 11]],
    ["冷房・暖房の効いた室内で過ごすと体が疲れる理由", [1, 2, 3, 6, 7, 8, 9, 11, 12]],
  ];
  for (const [t, m] of cases) assert.deepEqual(seasonOf(t).months, m, t);
});

test("季節でないものは拾わない（地名・言い回し・通年の言葉）", () => {
  for (const t of [
    "日差しで畳が変色する",
    "襖の日焼け",
    "掘りごたつをふさいで畳に戻す",
    "秋葉原のメイド美容室で髪を整える",
    "秋田出身のスタッフ",
    "春日部から来店する方へ",
    "常夏の沖縄で犬の皮膚を守る",
    "寒暖差で疲れやすい日のほぐし",
    "乾燥が気になる肌と湿気",
    "雨の日の墓参り",
    "小春日和の散歩",
    "桜木町駅から歩く",
    "春夏秋冬いつでも楽しめる",
    "一年中読める題材",
    "雪国の暮らし",
    "秋刀魚の塩焼き",
    "立冬",
    "聖蹟桜ヶ丘駅から",
    "雪が谷大塚",
    "君津で屋外作業が続く方へ：草むしりや畑仕事のあとの体の疲れ",
  ]) assert.deepEqual(seasonOf(t).months, [], t);
});

test("長い言葉を先に（新年度は新年と数えない）・拾った言葉を返す", () => {
  assert.deepEqual(seasonOf("新年度の準備").words, ["新年度"]);
  assert.deepEqual(seasonOf("夏休みの宿題").words, ["夏休み"]);
  assert.deepEqual(seasonOf("夏休みの宿題").months, [7, 8]);
});

test("サイトの言葉（extra・extraNeutral）", () => {
  assert.deepEqual(seasonOf("スノーシューで歩く森", { extra: [["スノーシュー", [12, 1, 2, 3]]] }).months, [1, 2, 3, 12]);
  assert.deepEqual(seasonOf("桜丘店のご案内", { extraNeutral: ["桜丘"] }).months, []);
  assert.deepEqual(seasonOf("夏井さんのコラム", { extraNeutral: ["夏井"] }).months, []);
});

test("選ぶ日（inSeason：季節の 14 日前から）", () => {
  assert.equal(inSeason([6, 7], "2026-12-08"), false);
  assert.equal(inSeason([6, 7], "2027-05-17"), lt14("2027-05-17", 6));
  assert.equal(inSeason([6, 7], "2027-05-20"), true);
  assert.equal(inSeason([6, 7], "2027-07-31"), true);
  assert.equal(inSeason([6, 7], "2027-08-01"), false);
  assert.equal(inSeason([1, 2, 12], "2026-12-08"), true);
  assert.equal(inSeason([], "2026-12-08"), true);
  assert.equal(inSeason([2, 3, 4], "2027-01-10"), false);
  assert.equal(inSeason([2, 3, 4], "2027-01-20"), true);
  assert.equal(inSeason([12], "2027-01-05"), false);
  assert.equal(inSeason([12], "2026-11-20"), true);
});

function lt14(d: string, month: number) {
  const [y, m, day] = d.split("-").map(Number);
  const x = new Date(Date.UTC(y, m - 1, day + 14));
  return x.getUTCMonth() + 1 === month;
}

test("作る日（windowMonths・fitsUseWindow・seasonPromptLine）", () => {
  assert.deepEqual(windowMonths("2026-12-07"), [12, 1, 2]);
  assert.deepEqual(windowMonths("2026-12-07", { from: 30, to: 75 }), [1, 2]);
  assert.deepEqual(windowMonths("2027-02-01"), [2, 3, 4]);
  assert.deepEqual(windowMonths("2027-05-01"), [5, 6, 7]);
  assert.equal(fitsUseWindow([6, 7], "2026-12-07"), false);
  assert.equal(fitsUseWindow([1, 2, 12], "2026-12-07"), true);
  assert.equal(fitsUseWindow([12], "2026-12-07", { from: 30, to: 75 }), false);
  assert.equal(fitsUseWindow([2, 3, 4], "2026-12-07"), true);
  assert.equal(fitsUseWindow([], "2026-12-07"), true);
  const line = seasonPromptLine("2026-12-07");
  assert.match(line, /12月〜2月ごろ/);
  assert.match(line, /（冬）に合うもの/);
  assert.match(line, /（春・梅雨・夏・秋の話題は出さない）/);
  assert.match(seasonPromptLine("2027-05-01"), /（春・梅雨・夏）に合うもの.*（秋・冬の話題は出さない）/);
});

// ─── サイトの試験（選ぶ・数える・案の検査・プロンプト） ───────────────────────────
import { SITE_FACTS, TOPICS, countUnusedTopics, pickTopic, seasonDeferredTopics, unusedAutoTopics, type AutoTopic } from "../lib/daily-post";
import { buildTopicsPrompt, topicUseWindow, validateCandidates, type TopicContext } from "../lib/daily-post-topics";

const auto = (title: string, slug: string, tags: string[], createdAt: string): AutoTopic => ({
  title, slug, category: "畳のお手入れ", tags, keyword: tags[0], searchIntent: "テスト", factsUsed: [], source: "auto", createdAt, reviewedAt: createdAt,
} as AutoTopic);
const allCurated = TOPICS.map((t) => ({ slug: t.slug, title: t.title, category: t.category }));

test("選ぶ：季節が合わない題材は飛ばし、次の題材を選ぶ。外さず順番も変えない", () => {
  const pool = [
    auto("夏の座敷に敷く籐の敷物を片づける前の確認の題材", "season-summer", ["夏", "籐の敷物", "片づけ"], "2026-12-01T00:00:00Z"),
    auto("座布団の表と裏を見分けてしまう向きをそろえる題材", "season-plain", ["座布団", "表と裏", "向き"], "2026-12-02T00:00:00Z"),
  ];
  assert.equal(pickTopic(allCurated, pool, new Set(), "2026-12-08")?.slug, "season-plain");
  assert.equal(pickTopic(allCurated, pool, new Set(), "2027-06-20")?.slug, "season-summer", "夏が来たら古い順で先に選ばれる");
  assert.equal(pool[0].retired, undefined, "飛ばしただけで外さない");
  assert.deepEqual(seasonDeferredTopics(allCurated, pool, "2026-12-08").map((d) => d.slug), ["season-summer"]);
});

test("数える：季節が合わない題材は未使用に数えない", () => {
  const pool = [auto("夏の座敷に敷く籐の敷物を片づける前の確認の題材", "season-summer", ["夏", "籐の敷物", "片づけ"], "2026-12-01T00:00:00Z")];
  assert.equal(unusedAutoTopics(allCurated, pool).length, 1);
  assert.equal(countUnusedTopics(allCurated, pool, "2026-12-08"), 0);
  assert.equal(countUnusedTopics(allCurated, pool, "2027-06-20"), 1);
});

const ctx = (today: string, pool: AutoTopic[] = []): TopicContext =>
  ({ today, existing: [], pool, recentFailed: [], columns: [], pages: [], owned: [], ownedForPrompt: [] }) as unknown as TopicContext;
const cand = (title: string, slug: string, tags: string[]) => ({
  title, slug, category: "畳のお手入れ", keyword: tags[0], searchIntent: "検索する人が知りたいこと", tags, factsUsed: [SITE_FACTS[0].id],
});

test("案の検査：期間に合わない季節の案は、理由つきで落とす", () => {
  const v = validateCandidates([cand("秋のあいだに網戸を外してしまっておく場所の決め方", "autumn-screen-storage", ["網戸", "秋", "しまい方"])], ctx("2026-12-08"), "2026-12-08T00:00:00Z");
  assert.equal(v.accepted.length, 0);
  assert.ok(v.rejected[0].reasons.some((r) => /季節が合わない（秋.*月。この題材は\d+月〜\d+月ごろに記事になる）/.test(r)), v.rejected[0].reasons.join("/"));
  const w = topicUseWindow(ctx("2026-12-08"));
  assert.equal(w.to - w.from, 45);
});

test("プロンプト：季節の一文があり、季節を並べた例は無い", () => {
  const p = buildTopicsPrompt(ctx("2026-12-08"));
  assert.match(p, /題材は \d+月〜\d+月ごろに記事になります/);
  assert.doesNotMatch(p, /梅雨の湿気|夏の日差し|寒暖差・乾燥・冷房/);
});
