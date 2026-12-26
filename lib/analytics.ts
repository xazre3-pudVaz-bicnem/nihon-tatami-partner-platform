/**
 * アクセス解析（GA4）。測定 ID は Vercel の環境変数 NEXT_PUBLIC_GA_ID（未登録のあいだは、タグも計測も動かない）。
 * 送るのは操作の種類だけ。お客様が入力した内容（名前・電話・メール・本文）は送らない。
 */
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID ?? "").trim();

type Gtag = (command: "event", name: string, params?: Record<string, string | number>) => void;

export function track(name: string, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", name, params);
}
