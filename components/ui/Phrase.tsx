import { Fragment, type ReactNode } from "react";
import { loadDefaultJapaneseParser } from "budoux";
import { keepAmounts } from "@/components/ui/amounts";

/**
 * 見出し・題名・目次・質問などの短い文字を、文節の間だけで折り返す。
 *   「琉球畳と縁なし畳は、何が違うか」→「琉球畳と」「縁なし畳は、」「何が」「違うか」の間だけ
 *
 * - Safari には word-break: auto-phrase が無く、「先に確かめるこ／と」のように、語の途中で折れるため
 * - 区切りに <wbr> を入れ、.phrase（app/globals.css。word-break: keep-all）で、ほかの所では折り返さない。
 *   1行に収まらないほど長い文節だけは、途中でも折り返す（overflow-wrap: anywhere）
 * - かっこや読点が中にある文節は、keep-all でも「小上がり（／4畳）を」のように折れる（Safari・Chrome とも）ので、その文節だけ nowrap で包む
 * - 金額（「48,000円〜」）も、桁の区切りで折れるので、塊にする
 * - 区切りはサーバー側で作る。"use client" の部品から読み込まない（辞書がブラウザに入ってしまう）
 * - 本文の段落には使わない。見出しを足したら npx tsx scripts/phrase-check.ts で区切りを確かめる
 */
export default function Phrase({ children }: { children: ReactNode }) {
  const text = plain(children);
  if (text === null || text.length < 3) return <>{children}</>;
  const parts = phrases(text);
  return (
    <span className="phrase">
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {BREAKS_INSIDE.test(part) && part.length <= 10 ? <span className="whitespace-nowrap">{part}</span> : keepAmounts(part)}
        </Fragment>
      ))}
    </span>
  );
}

/** keep-all でも中で折れる文節：開き括弧があるか、読点・閉じ括弧などの後ろに文字が続く */
const BREAKS_INSIDE = /[（「『【]|[、。）」』】・：]./;

/** 文字だけなら1つの文字列にする。リンクなどの要素が混ざっていれば null（区切らずに、そのまま出す） */
function plain(children: ReactNode): string | null {
  const list = Array.isArray(children) ? children : [children];
  return list.length > 0 && list.every((c) => typeof c === "string" || typeof c === "number") ? list.join("") : null;
}

const parser = loadDefaultJapaneseParser();
/** 単語の辞書（Node に入っている）。BudouX の区切りが、単語の途中に来ていないかを確かめる */
const dictionary = new Intl.Segmenter("ja", { granularity: "word" });

/** 途中で折り返さない語。BudouX と辞書が、途中で区切ってしまうもの（scripts/phrase-check.ts で見つけたら足す） */
const KEEP = [
  "畳替え",
  "表替え",
  "裏返し",
  "張替え",
  "張り替え",
  "貼り替え",
  "取り替え",
  "入れ替え",
  "塗り替え",
  "縁なし",
  "琉球畳",
  "七島い草",
  "い草",
  "くらべ",
  "しくみ",
  "見積もり",
  "お見積もり",
  "お問い合わせ",
  "立ち会い",
  "引き取り",
  "建て付け",
  "子ども部屋",
  "掘りごたつ",
  "くん煙剤",
  "たたみべり",
  "にいじゅく",
  "住まい",
  "におい",
  "へこ",
  "ささくれ",
  "はがし",
  "はがす",
  "はがれ",
  "焦がし",
  "逃がし",
  "とぐ",
  "なぜ",
  "少しずつ",
  "気をつけ",
  "その場",
  "どのくらい",
  "か所",
  "にくい",
  "にくく",
];

/** 文節に分ける。つなげると、元の文字と同じになる */
export function phrases(text: string): string[] {
  const chunks = parser
    .parse(text)
    // 読点・句点・「・」「：」「／」「〜」・空白の後ろと、開き括弧の手前でも区切る（BudouX は、ここで区切らないことがある）
    .flatMap((chunk) => chunk.split(/(?<=[、。・：／/｜〜～])|(?<=\s)(?=\S)|(?=[（「『【])/))
    .filter((chunk) => chunk !== "");
  const keep = keepRanges(text);
  const out: string[] = [];
  let at = 0;
  for (const chunk of chunks) {
    const prev = out[out.length - 1];
    if (prev !== undefined && joined(prev, chunk, keep.some(([from, to]) => from < at && at < to))) out[out.length - 1] = prev + chunk;
    else out.push(chunk);
    at += chunk.length;
  }
  return out;
}

/** 前の語に付けて読む語（「確かめる｜こと」「見て｜おく」「床に｜する」「住まい｜ごとに」「捨て｜方」）。行の頭に、これだけが残らないようにする */
const TAILS: [prev: RegExp, next: RegExp][] = [
  [/[ぁ-んァ-ヶ一-龠]$/, /^(?:こと|とき|もの|ところ|ほう|あと|あいだ|ため|わけ|とおり|ごと|でも|では|には|から|まで|より|だけ|ほど)/],
  [/[ぁ-ん]$/, /^方(?![一-龠])/],
  [/[てで]$/, /^(?:おく|おい|いる|いた|いて|ある|あっ|みる|くる|もら|ほしい|いただ|くださ|しま)/],
  [/[にとをくう]$/, /^(?:する|した|して|なる|なっ|なり)/],
];
/** 付けたあとの長さの上限。長い文節は、狭い画面の1行に収まらない */
const TAIL_MAX = 9;

/** この2つの間で折り返してはいけないか */
function joined(prev: string, next: string, insideWord: boolean): boolean {
  return (
    insideWord ||
    !next.trim() ||
    // 助詞だけ（「引き取る、｜と」）
    /^[がとにのはへもをで]$/.test(next.trim()) ||
    prev.length + next.trim().length <= TAIL_MAX && TAILS.some(([p, n]) => p.test(prev) && n.test(next)) ||
    // 数字や英字の途中（「平成1｜8年」）、数の範囲（「2〜3日」）
    /[0-9A-Za-z.,]$/.test(prev) && /^[0-9A-Za-z.,%]/.test(next) ||
    /[0-9][〜～]$/.test(prev) && /^[0-9]/.test(next) ||
    // 行の頭に来てはいけない文字、行の末に来てはいけない文字
    /^[、。，．・：）」』】？！ー〜～％／/]/.test(next) ||
    /[（「『【]$/.test(prev) ||
    // 動詞が2つつながった語（「打ち｜替え」「使い｜分ける」）
    /(?:[一-龠][りきちみぎびけせめれげべ]|[使洗思吸買払扱追]い|[考数植据]え)$/.test(prev) && /^[一-龠][ぁ-ん]/.test(next)
  );
}

/** 途中で折り返さない範囲（文字の位置）。助詞で始まる語（「について」）は、助詞のすぐ後ろで折り返してよいので、先頭の1字を除く */
function keepRanges(text: string): [number, number][] {
  const ranges = [...dictionary.segment(text)]
    .filter((s) => s.isWordLike && s.segment.length > 1 && !s.segment.includes("・"))
    .map((s): [number, number] => [s.index + (/^[はがをにでとのもへやな]/.test(s.segment) ? 1 : 0), s.index + s.segment.length]);
  for (const word of KEEP) {
    for (let at = text.indexOf(word); at !== -1; at = text.indexOf(word, at + 1)) ranges.push([at, at + word.length]);
  }
  return ranges;
}
