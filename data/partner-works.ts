/**
 * 施工実績（提携の施工店が施工した現場の、実際の工事の写真）。
 *
 * 2026-12-18 に運営者から：提携の施工店の施工写真を、葛飾畳店のページにも施工実績として載せてよい
 * （「同じ写真を複数サイトに使ってよい」「施工写真は共有して」）。
 *
 * - 料金表から計算した「工事の例」（data/work-examples.ts）とは分けて持つ。出すのは /works の「施工実績」の区画と、トップの施工実績だけ。
 * - 「提携施工店の施工」という札は付けない。提携の施工店の施工であることは、区画の説明文に書く。
 *   葛飾畳店の自社施工のようには書かない。
 * - 施工店の名前・連絡先は書かない。書かないこと：施工した地域・金額・工期・お客様のこと・畳表の素材（写真では分からない）。
 * - 文は、写真で言えることだけ。「琉球畳」とは書かない（このサイトでは、琉球畳を七島い草の縁なし畳と説明している。素材は写真では分からない）。
 * - 写真は、人・持ち物・窓の外が写っていないものだけ（public/images/nihon-tatami/jisseki/。幅 1200px・位置情報などの埋め込みなし）。
 *   お客様の掲載の了承は得ている（2026-12-21 に運営者から「了承もらってる」）。
 */
export type PartnerWorkPhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** 写真の下に出す説明（写真で言えることだけ） */
  caption: string;
};

export type PartnerWork = {
  id: string;
  title: string;
  /** 見出しの下に出す、工事の説明 */
  text: string;
  before: PartnerWorkPhoto;
  after: PartnerWorkPhoto;
  /** 関係するサービスのページ */
  related: { href: string; label: string }[];
};

export const PARTNER_WORKS: PartnerWork[] = [
  {
    id: "herinashi",
    title: "縁あり畳から、縁なし畳（半畳）への変更",
    text: "和室の縁あり畳を、縁の無い正方形（半畳）の畳に替えた現場です。",
    before: {
      src: "/images/nihon-tatami/jisseki/herinashi-before.webp",
      alt: "替える前の和室の畳。黒い縁の付いた長方形の畳で、表面のあちこちがすり切れて白っぽくなっている",
      width: 1200,
      height: 900,
      caption: "黒い縁の付いた長方形の畳でした。表面のあちこちが、すり切れて白っぽくなっています。",
    },
    after: {
      src: "/images/nihon-tatami/jisseki/herinashi-after.webp",
      alt: "替えたあとの和室。縁の無い正方形の畳が、市松模様に並んでいる",
      width: 1200,
      height: 900,
      caption: "縁の無い正方形（半畳）の畳が、市松模様に並んでいます。",
    },
    related: [{ href: "/services/herinashi-tatami", label: "縁なし畳の費用・種類・選び方" }],
  },
];
