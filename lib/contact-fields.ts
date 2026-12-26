/**
 * お問い合わせフォームの項目。
 *
 * 送信は /api/contact → （next.config.ts の rewrites）→ 運営会社（株式会社サイプレス）のサイトの受け口
 * https://www.cypress-all.co.jp/api/contact/tatami → info@cypress-all.co.jp。
 * 選択肢は受け口（リポジトリ cypress の lib/contact-tatami.ts の TATAMI_TOPICS）と同じ文字にする。片方だけ直さない。
 */
export const CONTACT_TOPICS = {
  omotegae: "畳の表替え・裏返し",
  shinchou: "畳の新調",
  herinashi: "縁なし畳・和紙畳・樹脂畳",
  fusuma: "襖・障子の張替え",
  interior: "和室リフォーム・内装工事",
  restoration: "賃貸の原状回復",
  business: "法人・管理会社のご相談",
  facility: "旅館・寺社・施設のご相談",
  other: "その他・まだ決まっていない",
} as const;

export type ContactTopicId = keyof typeof CONTACT_TOPICS;

export const PHOTO_LIMITS = { count: 3, bytes: 1_000_000, maxSide: 1600 } as const;

/** お問い合わせフォームの位置に進み、相談の内容を選んでおくリンク */
export function contactHref(topic?: ContactTopicId): string {
  return topic ? `/contact?topic=${topic}#form` : "/contact#form";
}

/** 料金の目安の計算から、フォームの「くわしい内容」へ文を渡すための入れ物（URL に載せない） */
export const CONTACT_DRAFT_KEY = "tatami-contact-draft";
