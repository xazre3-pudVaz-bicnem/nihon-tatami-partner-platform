import { SITE_URL } from "@/lib/site";

/** 一覧のページの ItemList。ページに出している項目だけを渡す */
export function itemListSchema(items: { href: string; title: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.title, url: `${SITE_URL}${item.href}` })),
  };
}
