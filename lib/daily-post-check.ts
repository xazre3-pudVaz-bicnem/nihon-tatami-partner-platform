/**
 * 自動投稿の記事の、事実と言葉の検査（2026-12-26）。
 *
 * 10月まで GitHub Actions で動いていた scripts/generate-daily-post.ts の品質チェック（文字化け・旧店名・埼玉・定型文・誇大表現）を
 * そのまま引き継ぎ、README の「禁止表現」と、サイトの事実の決まり（施工件数・満足度・創業年・資格・保証・お客様の声・施工実績・
 * 金額・公的な制度を書かない）を足した。どれかに当たった記事は、公開も下書きもしない（lib/daily-post.ts の checkArticle）。
 *
 * 考え方：確認できない「自社の話」と「数字・制度」を止める。「業者を選ぶときは保証の内容を確かめる」「施工例の写真を見る」のような
 *   一般の助言は止めない（止めると、まともな記事まで落ちて投稿が止まる）。規則を足したら scripts/test-daily-post-check.ts に例を足す。
 */

export const SITE_ORIGIN = "https://www.tatami-partners.jp";

/** 本文からつないでよい、サイトに実在するページ（これ以外のリンクがある記事は落とす。test-daily-post-check.ts が実在を確かめる） */
export const INTERNAL_LINKS: Record<string, string> = {
  "/services": "サービス一覧",
  "/services/tatami": "畳工事",
  "/services/tatami-omotegae": "畳の表替え",
  "/services/tatami-uragaeshi": "畳の裏返し",
  "/services/tatami-shinchou": "畳の新調",
  "/services/tatami-beri": "畳の縁",
  "/services/washi-tatami": "和紙畳",
  "/services/herinashi-tatami": "縁なし畳",
  "/services/ryukyu-tatami": "琉球畳",
  "/services/fusuma-shoji-amido": "襖・障子・網戸の張替え",
  "/fusuma": "襖の張替え",
  "/fusuma/replacement": "襖の張替えの進め方",
  "/shoji": "障子の張替え",
  "/shoji/replacement": "障子の張替えの進め方",
  "/shoji/strong-paper": "破れにくい障子紙",
  "/interior": "内装工事",
  "/interior/house-renovation": "和室リフォーム",
  "/interior/cross": "壁紙の張替え",
  "/interior/floor": "床の張替え",
  "/flooring": "床工事",
  "/restoration": "原状回復",
  "/restoration/rental": "賃貸の原状回復",
  "/restoration/owner": "オーナー向けの原状回復",
  "/restoration/management-company": "管理会社向けの原状回復",
  "/business": "法人・施設向けの工事",
  "/business/ryokan": "旅館・ホテルの畳",
  "/business/store": "店舗の畳",
  "/business/temple-shrine": "寺院・神社の畳",
  "/business/property-management": "管理会社の方へ",
  "/business/rental-owner": "賃貸オーナーの方へ",
  "/for-temple": "寺院・神社の方へ",
  "/needs/mold": "畳のカビ",
  "/needs/dani": "畳のダニ",
  "/needs/sasakure": "畳のささくれ",
  "/needs/sunken-tatami": "畳の沈み",
  "/needs/children": "子どものいる家の畳",
  "/needs/before-sale": "売却前の畳と内装",
  "/needs/before-guest-arrival": "お客様を迎える前の畳替え",
  "/problems/shoji-tear": "障子の破れ",
  "/purpose/modern-japanese-room": "和モダンの部屋づくり",
  "/materials/igusa": "い草の畳表",
  "/materials/japanese-igusa": "国産い草",
  "/guide/how-to-choose-tatami": "畳の選び方",
  "/guide/tatami-maintenance": "畳のお手入れ",
  "/compare/omotegae-uragaeshi-shinchou": "表替え・裏返し・新調の違い",
  "/compare/igusa-washi-resin": "い草・和紙・樹脂の比較",
  "/works": "施工例",
  "/flow": "ご相談から工事までの流れ",
  "/price": "料金の目安",
  "/contact": "お問い合わせ",
  "/about": "会社案内",
  "/area/katsushika": "葛飾区の畳工事",
  "/area/katsushika/guide-tatami-price": "葛飾区の畳の料金ガイド",
  "/area/katsushika/guide-tatami-maintenance": "葛飾区の畳のお手入れガイド",
  "/area/katsushika/problems/tatami-mold": "葛飾区の畳のカビ",
  "/area/katsushika/problems/tatami-gap": "畳のすき間",
  "/area/katsushika/problems/tatami-edge-damage": "畳の縁の傷み",
  "/area/katsushika/problems/tatami-flood-damage": "畳の水濡れ・浸水",
};

/** 自社の名前・自社を指す語（このあとの「実績」「保証」などは、確認できない自社の話） */
const US = "(?:葛飾畳店|当店|弊社|当社|私たち|わたしたち|私ども)";

/** 使わない表現（当たった語と理由） */
export const BANNED_IN_ARTICLE: { re: RegExp; why: string }[] = [
  // ─── 前の生成スクリプトの品質チェックから ───
  { re: /[Ѐ-ӿ]/, why: "キリル文字の混入" },
  { re: /[가-힣]/, why: "ハングルの混入" },
  { re: /潮湿/, why: "中国語表現の混入" },
  { re: /パートナーズ/, why: "旧店名の混入" },
  { re: /埼玉/, why: "旧店名・旧対象エリア「埼玉」の混入（対応エリアは葛飾区）" },
  { re: /本記事では|この記事では|このガイドでは|いかがでした/, why: "定型文" },
  { re: /表替え[（(]ひょうがえ[）)]/, why: "誤ルビ（表替え＝おもてがえ）" },
  // ─── README の「禁止表現」（根拠のない断定・誇大な表現） ───
  { re: /最安|格安|激安|地域一番|日本一|世界一|業界(?:最強|最安|初|トップ|No)|必ず即日|お約束します|(?:No|№)\.?\s*[1１]|ナンバーワン/i, why: "根拠のない・誇大な表現" },
  { re: /絶対(?!値|湿度)|100\s*[%％]|１００\s*[%％]/, why: "断定の表現（絶対・100%）" },
  // ─── 金額（料金ページの改定に、記事が追いつかないため書かない。/price へ案内する） ───
  { re: /[0-9０-９][0-9０-９,，.．〜~\-－]*\s*(?:円|万円|千円)(?!玉|硬貨)|[一二三四五六七八九十数][十百千万]+円(?!玉|硬貨)|[¥￥]\s*[0-9０-９]/, why: "金額（記事には書かず、料金ページへ案内する）" },
  // ─── 公的な制度・統計（出典と確認日を付けられないため書かない） ───
  {
    re: /補助金|助成金|給付金|支援金|補助制度|助成制度|減税|税制|控除|国土交通省|国交省|厚生労働省|消費者庁|国民生活センター|ガイドライン|条例|民法|建築基準法|消防法|法律で|法令|法定|統計|(?:調査|アンケート)(?:結果)?によると/,
    why: "公的な制度・法令・統計（確認できる出典が無い）",
  },
  // ─── 確認できない自社の話（件数・満足度・創業年・資格・保証） ───
  { re: /実績(?:多数|豊富|[0-9０-９])|豊富な(?:施工)?実績|数多くの(?:施工)?実績|多数の(?:施工)?実績|累計/, why: "施工の実績・件数" },
  { re: new RegExp(`${US}[^。\\n]{0,30}(?:実績|件以上|年以上|資格|技能士|認定|受賞|保証)`), why: "確認できない自社の話（実績・年数・資格・保証）" },
  { re: /創業(?!者)|老舗|[0-9０-９]+年の(?:経験|実績|歴史)|[0-9０-９]+代目/, why: "創業年・店の歴史" },
  { re: /一級技能士|二級技能士|畳製作技能士|有資格者?が|資格を持つ(?:職人|スタッフ)|職人歴/, why: "資格・経歴" },
  { re: /保証(?:いたします|致します|します|付き|つき)|返信保証|満足保証|満足度\s*[0-9０-９]|顧客満足度/, why: "保証・満足度" },
  // ─── 作られたお客様の声・施工の話 ───
  {
    re: /お声を(?:いただ|頂)|(?:ご)?好評を(?:いただ|頂)|ご満足(?:いただけました|いただきました|頂きました|の声)|お客様(?:の声|から(?:も)?(?:は)?[^。\n]{0,40}(?:いただ|頂|言われ|と喜))|お喜びの声|喜ばれ(?:ました|ています)/,
    why: "お客様の声",
  },
  {
    re: /先日|以前(?:に)?(?:ご依頼|お伺い|伺)|(?:ご)?依頼(?:を)?(?:いただ|頂)(?:いた|きました)|施工(?:いた|致)?しました|担当(?:いた|致)?しました|(?:張り替え|張替え|表替え|新調)(?:を)?(?:いた|致)しました|お手伝い(?:いた|致)?しました|私が(?:伺|担当|訪)/,
    why: "実際に施工した話のような書き方",
  },
];

/** 数字のあとの単位（cm など。日本語に隣り合っていても、不自然な英字とは数えない） */
const UNIT_RE = /([0-9０-９.．数何])\s*(?:mm|cm|km|kg|ml|cc|m²|㎡|m|g|℃|px)(?![a-z])/g;
/** 日本語の語のとなりの小文字の英字（「い grass」「琉lucy」のような混入）。前の生成スクリプトと同じ見方 */
const LATIN_IN_JA_RE = /[぀-ヿ一-鿿][a-z]{2,}|[a-z]{2,}[぀-ヿ一-鿿]/g;

/** 本文のリンク先（Markdown のリンクと、裸の URL） */
export function linksIn(text: string): string[] {
  const md = [...text.matchAll(/\]\(\s*<?([^)\s>]+)/g)].map((m) => m[1]);
  const bare = [...text.replace(/\]\([^)]*\)/g, "]").matchAll(/https?:\/\/[\w\-./?#%&=:@~+]+/g)].map((m) => m[0]);
  return [...md, ...bare];
}

/** リンク先のページ（サイトの中なら /path、外なら null） */
export function internalPath(url: string): string | null {
  let rest = url;
  if (/^https?:\/\//i.test(url)) {
    if (!url.startsWith(SITE_ORIGIN)) return null;
    rest = url.slice(SITE_ORIGIN.length);
    if (rest && !/^[/#?]/.test(rest)) return null; // https://www.tatami-partners.jp.example など
  } else if (!url.startsWith("/") || url.startsWith("//")) {
    return null;
  }
  const path = rest.replace(/[?#].*$/, "").replace(/\/+$/, "");
  return path || "/";
}

/** 記事の本文・説明文の、事実と言葉の検査。問題の一覧（空なら合格） */
export function factProblems(text: string): string[] {
  const problems: string[] = [];
  for (const { re, why } of BANNED_IN_ARTICLE) {
    const hit = text.match(re)?.[0];
    if (hit) problems.push(`使わない表現「${hit.slice(0, 40)}」：${why}`);
  }
  const plain = text
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/https?:\/\/[\w\-./?#%&=:@~+]+/g, "")
    .replace(UNIT_RE, "$1");
  const latin = plain.match(LATIN_IN_JA_RE);
  if (latin) problems.push(`日本語に隣接する不自然な英字：${[...new Set(latin)].slice(0, 5).join("・")}`);
  const badLinks = linksIn(text).filter((url) => {
    const p = internalPath(url);
    return !p || !(p in INTERNAL_LINKS);
  });
  if (badLinks.length > 0) problems.push(`決めたページ以外へのリンク：${[...new Set(badLinks)].slice(0, 5).join("・")}`);
  return problems;
}
