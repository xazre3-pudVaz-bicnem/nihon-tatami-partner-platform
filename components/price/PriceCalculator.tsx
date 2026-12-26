"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BUILDING_PRICES, TATAMI_PRICES, yenFrom, type PriceRow } from "@/data/prices";
import { CONTACT_DRAFT_KEY, contactHref, type ContactTopicId } from "@/lib/contact-fields";
import { track } from "@/lib/analytics";

/** 1枚あたりの目安がある工事だけを選べるようにする。半畳の縁なし畳は、1畳を2枚と数える */
const PLANS = TATAMI_PRICES.flatMap((row) => {
  const yen = yenFrom(row);
  return yen === null ? [] : [{ row, yen, perMat: /半畳/.test(row.service) ? 2 : 1 }];
});
const FUSUMA = BUILDING_PRICES.find((r) => r.service.startsWith("ふすま") && yenFrom(r) !== null) as PriceRow;
const SHOJI = BUILDING_PRICES.find((r) => r.service.startsWith("障子") && yenFrom(r) !== null) as PriceRow;
const ROOMS = [
  { label: "4畳半", mats: 4.5 },
  { label: "6畳", mats: 6 },
  { label: "8畳", mats: 8 },
  { label: "10畳", mats: 10 },
];
const STANDARD = Math.max(0, PLANS.findIndex((p) => /国産い草・機械すき/.test(p.row.service)));

const yen = (n: number) => `${n.toLocaleString("ja-JP")}円`;
const topicOf = (service: string): ContactTopicId => (/縁なし|琉球|和紙|樹脂/.test(service) ? "herinashi" : /新調/.test(service) ? "shinchou" : "omotegae");

function Stepper({ label, value, onChange, unit }: { label: string; value: number; onChange: (n: number) => void; unit: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border border-border bg-white px-4 py-3">
      <span className="text-sm text-sumi">{label}</span>
      <span className="flex items-center gap-2">
        <button type="button" onClick={() => onChange(Math.max(0, value - 1))} className="h-11 w-11 border border-border text-lg text-sumi disabled:opacity-30" disabled={value === 0} aria-label={`${label}を1${unit}減らす`}>
          −
        </button>
        <span className="w-14 text-center text-base text-sumi" aria-live="polite">
          {value}
          {unit}
        </span>
        <button type="button" onClick={() => onChange(Math.min(30, value + 1))} className="h-11 w-11 border border-border text-lg text-sumi" aria-label={`${label}を1${unit}増やす`}>
          ＋
        </button>
      </span>
    </div>
  );
}

export default function PriceCalculator() {
  const [plan, setPlan] = useState(STANDARD);
  const [mats, setMats] = useState(6);
  const [fusuma, setFusuma] = useState(0);
  const [shoji, setShoji] = useState(0);

  const result = useMemo(() => {
    const p = PLANS[plan];
    // 4畳半は 4.5 枚分（葛飾区の料金のページの部屋別の表と同じ数え方）。半畳のものは、1畳を2枚と数える
    const sheets = mats * p.perMat;
    const lines = [{ label: `${p.row.service}　${sheets}枚分`, amount: p.yen * sheets }];
    if (fusuma) lines.push({ label: `${FUSUMA.service}　${fusuma}枚`, amount: (yenFrom(FUSUMA) ?? 0) * fusuma });
    if (shoji) lines.push({ label: `${SHOJI.service}　${shoji}枚`, amount: (yenFrom(SHOJI) ?? 0) * shoji });
    return { service: p.row.service, lines, total: lines.reduce((sum, l) => sum + l.amount, 0) };
  }, [plan, mats, fusuma, shoji]);

  const room = ROOMS.find((r) => r.mats === mats)?.label ?? `${mats}畳`;

  function keepDraft() {
    const text = [`料金の目安の計算：${room}`, ...result.lines.map((l) => `・${l.label}（${yen(l.amount)}〜）`), `合計の目安：${yen(result.total)}〜（税込）`, "", "気になっていること："].join("\n");
    try {
      sessionStorage.setItem(CONTACT_DRAFT_KEY, text);
    } catch {}
    track("price_calc_to_contact", { service: result.service });
  }

  return (
    <div>
      <h2 className="mb-3 text-2xl text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
        <span className="inline-block">お部屋の広さから、</span>
        <span className="inline-block">料金の目安を計算する</span>
      </h2>
      <p className="mb-7 text-sm leading-relaxed text-sumi/70">下の表の「1枚あたりの目安」に、枚数を掛けた金額です。個人情報の入力は要りません。</p>

      <fieldset className="mb-6">
        <legend className="mb-2 text-xs text-sumi/70">お部屋の広さ</legend>
        <div className="grid grid-cols-4 gap-2">
          {ROOMS.map((r) => (
            <button
              key={r.label}
              type="button"
              aria-pressed={mats === r.mats}
              onClick={() => setMats(r.mats)}
              className={`min-h-12 border text-sm transition-colors ${mats === r.mats ? "border-sumi bg-sumi text-white" : "border-border bg-white text-sumi hover:border-sumi"}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mb-6">
        <label htmlFor="calc-plan" className="mb-2 block text-xs text-sumi/70">
          工事と素材
        </label>
        <select id="calc-plan" value={plan} onChange={(e) => setPlan(Number(e.target.value))} className="w-full border border-border bg-white px-4 py-3 text-base text-sumi focus:border-ai focus:outline-none">
          {PLANS.map((p, i) => (
            <option key={p.row.service} value={i}>
              {p.row.service}（{p.row.price}／枚）
            </option>
          ))}
        </select>
      </div>

      <div className="mb-8 grid gap-3 sm:grid-cols-2">
        <Stepper label="ふすまの張替え" value={fusuma} onChange={setFusuma} unit="枚" />
        <Stepper label="障子の張替え" value={shoji} onChange={setShoji} unit="枚" />
      </div>

      <div className="border-t-2 border-kincya bg-white p-6 sm:p-8" aria-live="polite">
        <ul className="space-y-2 text-sm text-sumi/75">
          {result.lines.map((line) => (
            <li key={line.label} className="flex items-baseline justify-between gap-4">
              <span>{line.label}</span>
              <span className="whitespace-nowrap">{yen(line.amount)}〜</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 flex items-baseline justify-between gap-4 border-t border-border pt-5">
          <span className="text-sm text-sumi">合計の目安（税込）</span>
          <span className="whitespace-nowrap text-3xl text-kincya-ink" style={{ fontFamily: "var(--font-serif)" }}>
            {yen(result.total)}〜
          </span>
        </p>
        <p className="mt-4 text-xs leading-relaxed text-sumi/65">
          家具の移動・古い畳の処分・畳床の補修・遠方への出張などで、金額が変わることがあります。正確な金額は、無料の現地確認のあとにお見積もりします。
        </p>
        <Link
          href={contactHref(topicOf(result.service))}
          onClick={keepDraft}
          className="mt-6 flex min-h-14 w-full items-center justify-center bg-kincya-ink px-6 text-center text-[15px] tracking-wider text-white transition-colors duration-300 hover:bg-do"
        >
          <span>
            <span className="inline-block">この内容で</span>
            <span className="inline-block">無料見積もりを相談する</span>
          </span>
        </Link>
      </div>
    </div>
  );
}
