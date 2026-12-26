"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONTACT_DRAFT_KEY, CONTACT_TOPICS, PHOTO_LIMITS, type ContactTopicId } from "@/lib/contact-fields";
import { SITE_EMAIL, SITE_TEL } from "@/lib/site";
import { track } from "@/lib/analytics";

const TEL_HREF = `tel:${SITE_TEL.replace(/-/g, "")}`;
const FAILURE = "送信できませんでした。";

type Form = {
  topic: ContactTopicId | "";
  name: string;
  company: string;
  tel: string;
  email: string;
  area: string;
  message: string;
  method: string;
};
type Errors = Partial<Record<"topic" | "name" | "contact" | "tel" | "email" | "privacy" | "photos", string>>;
type Photo = { url: string; base64: string };

const EMPTY: Form = { topic: "", name: "", company: "", tel: "", email: "", area: "", message: "", method: "" };
const BUSINESS_TOPICS: ReadonlySet<string> = new Set(["business", "facility", "restoration"]);

/** 写真を、長辺1600px・1MB以内の JPEG に縮める（位置情報などの埋め込みも、ここで落ちる） */
async function shrink(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, PHOTO_LIMITS.maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.82, 0.7, 0.55, 0.4]) {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
      if (dataUrl.startsWith("data:image/jpeg") && base64.length * 0.75 <= PHOTO_LIMITS.bytes) return { url: dataUrl, base64 };
    }
    throw new Error("size");
  } finally {
    URL.revokeObjectURL(url);
  }
}

const inputClass =
  "w-full border border-border text-base sm:text-sm text-sumi py-3 px-4 bg-shiro focus:outline-none focus:border-ai focus-visible:ring-2 focus-visible:ring-ai/30 transition-colors";
const labelClass = "block text-xs text-sumi/70 mb-2 tracking-wide";

function Required() {
  return <span className="ml-1 text-kincya-ink">必須</span>;
}

export default function ContactForm() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [privacy, setPrivacy] = useState(false);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "photos" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const [replied, setReplied] = useState(false);
  const shownAt = useRef(0);
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // リンク元で選ばれた相談の内容（?topic=…・#business）と、料金の目安の計算の結果を入れておく
  useEffect(() => {
    shownAt.current = performance.now();
    const topic = new URLSearchParams(location.search).get("topic") ?? (location.hash === "#business" ? "business" : "");
    let draft = "";
    try {
      draft = sessionStorage.getItem(CONTACT_DRAFT_KEY) ?? "";
      sessionStorage.removeItem(CONTACT_DRAFT_KEY);
    } catch {}
    const id = requestAnimationFrame(() => {
      setForm((prev) => ({
        ...prev,
        topic: prev.topic || (topic in CONTACT_TOPICS ? (topic as ContactTopicId) : ""),
        message: prev.message || draft,
      }));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (status === "sent") doneRef.current?.focus();
  }, [status]);

  const set = (key: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!started.current) {
      started.current = true;
      track("form_start", { form: "contact" });
    }
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
  };

  async function addPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    const room = PHOTO_LIMITS.count - photos.length;
    if (!files.length) return;
    setStatus("photos");
    const added: Photo[] = [];
    let problem = files.length > room ? `写真は${PHOTO_LIMITS.count}枚までです。` : "";
    for (const file of files.slice(0, room)) {
      try {
        added.push(await shrink(file));
      } catch {
        problem = "読み込めない写真がありました。別の写真を選ぶか、メールに添付してお送りください。";
      }
    }
    setPhotos((prev) => [...prev, ...added]);
    setErrors((prev) => ({ ...prev, photos: problem || undefined }));
    setStatus("idle");
  }

  function validate(): Errors {
    const found: Errors = {};
    if (!form.topic) found.topic = "ご相談の内容を選んでください";
    if (!form.name.trim()) found.name = "お名前を入力してください";
    if (!form.tel.trim() && !form.email.trim()) found.contact = "電話番号かメールアドレスの、どちらかを入力してください";
    if (form.tel.trim() && form.tel.replace(/[^0-9０-９]/g, "").length < 9) found.tel = "電話番号を確かめてください";
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = "メールアドレスの形を確かめてください";
    if (!privacy) found.privacy = "プライバシーポリシーへの同意をお願いします";
    return found;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status !== "idle") return;
    const found = validate();
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) {
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          topic: form.topic ? CONTACT_TOPICS[form.topic] : "",
          photos: photos.map((p) => p.base64),
          confirm_note: note,
          elapsed: Math.round(performance.now() - shownAt.current),
        }),
      });
      const result = (await res.json().catch(() => null)) as { ok?: boolean; replied?: boolean; error?: string } | null;
      // 受け口が「受け付けた」と返したときだけ、完了にする（届いていないのに完了を見せない）
      if (!res.ok || result?.ok !== true) {
        setFailure(result?.error || FAILURE);
        setStatus("idle");
        return;
      }
      setReplied(result.replied === true);
      setStatus("sent");
      track("generate_lead", { form: "contact", topic: form.topic });
    } catch {
      setFailure(FAILURE);
      setStatus("idle");
    }
  }

  if (status === "sent") {
    return (
      <div ref={doneRef} tabIndex={-1} className="border border-border bg-white p-8 text-center focus:outline-none" role="status">
        <h3 className="mb-4 text-2xl text-sumi" style={{ fontFamily: "var(--font-serif)" }}>
          <span className="inline-block">お問い合わせを</span>
          <span className="inline-block">受け付けました</span>
        </h3>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-sumi/75">
          ありがとうございます。内容を確認して、担当者からご連絡します。
          {replied && "確認のメールをお送りしましたので、届いているかをご覧ください。"}
        </p>
        <p className="mt-6 text-sm text-sumi/75">
          お急ぎのときは
          <a href={TEL_HREF} className="ml-1 whitespace-nowrap text-lg text-kincya-ink underline underline-offset-4">
            {SITE_TEL}
          </a>
        </p>
      </div>
    );
  }

  const isBusiness = BUSINESS_TOPICS.has(form.topic);
  const invalid = (key: keyof Errors) => ({ "aria-invalid": errors[key] ? true : undefined, "aria-describedby": errors[key] ? `err-${key}` : undefined });
  const errorText = (key: keyof Errors) =>
    errors[key] ? (
      <p id={`err-${key}`} className="mt-1.5 text-xs text-do">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="space-y-6 border border-border bg-white p-6 sm:p-9">
      <div>
        <label htmlFor="c-topic" className={labelClass}>
          ご相談の内容
          <Required />
        </label>
        <select id="c-topic" value={form.topic} onChange={set("topic")} className={inputClass} {...invalid("topic")}>
          <option value="">選んでください</option>
          {Object.entries(CONTACT_TOPICS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        {errorText("topic")}
      </div>

      <div>
        <label htmlFor="c-name" className={labelClass}>
          お名前
          <Required />
        </label>
        <input id="c-name" type="text" autoComplete="name" value={form.name} onChange={set("name")} className={inputClass} {...invalid("name")} />
        {errorText("name")}
      </div>

      {isBusiness && (
        <div>
          <label htmlFor="c-company" className={labelClass}>
            会社名・施設名（あれば）
          </label>
          <input id="c-company" type="text" autoComplete="organization" value={form.company} onChange={set("company")} className={inputClass} />
        </div>
      )}

      <fieldset>
        <legend className={labelClass}>
          ご連絡先（どちらか1つで大丈夫です）
          <Required />
        </legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-tel" className="sr-only">
              電話番号
            </label>
            <input
              id="c-tel"
              type="tel"
              autoComplete="tel"
              placeholder="電話番号"
              value={form.tel}
              onChange={set("tel")}
              className={inputClass}
              aria-invalid={errors.tel || errors.contact ? true : undefined}
              aria-describedby={errors.tel ? "err-tel" : errors.contact ? "err-contact" : undefined}
            />
            {errorText("tel")}
          </div>
          <div>
            <label htmlFor="c-email" className="sr-only">
              メールアドレス
            </label>
            <input
              id="c-email"
              type="email"
              autoComplete="email"
              placeholder="メールアドレス"
              value={form.email}
              onChange={set("email")}
              className={inputClass}
              {...invalid("email")}
            />
            {errorText("email")}
          </div>
        </div>
        {errorText("contact")}
      </fieldset>

      <div>
        <label htmlFor="c-area" className={labelClass}>
          場所（町名まで。任意）
        </label>
        <input
          id="c-area"
          type="text"
          placeholder="例：葛飾区亀有"
          value={form.area}
          onChange={set("area")}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="c-message" className={labelClass}>
          くわしい内容（任意）
        </label>
        <textarea
          id="c-message"
          rows={5}
          placeholder={isBusiness ? "例：2DKの退去後で、和室6畳の表替えとクロスの張替えを見積もってほしい" : "例：6畳の和室。色あせとささくれが気になる。家具が2つある"}
          value={form.message}
          onChange={set("message")}
          className={inputClass}
        />
        <p className="mt-1.5 text-xs leading-relaxed text-sumi/60">枚数や状態が分からなければ、空欄のままで構いません。</p>
      </div>

      <div>
        <p className={labelClass}>畳やお部屋の写真（任意・{PHOTO_LIMITS.count}枚まで）</p>
        <p className="mb-3 text-xs leading-relaxed text-sumi/60">お部屋の全体と、気になる所の近くを撮った写真があると、お見積もりの話が早く進みます。</p>
        <div className="flex flex-wrap items-center gap-3">
          {photos.map((photo, index) => (
            <span key={photo.url.slice(-40) + index} className="relative block h-20 w-20 overflow-hidden border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element -- 端末の中の写真の控え。最適化の対象ではない */}
              <img src={photo.url} alt={`選んだ写真 ${index + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== index))}
                className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center bg-sumi/80 text-sm text-white"
                aria-label={`写真 ${index + 1} を外す`}
              >
                ×
              </button>
            </span>
          ))}
          {photos.length < PHOTO_LIMITS.count && (
            <label className="inline-flex min-h-12 cursor-pointer items-center border border-sumi/30 bg-shiro px-5 text-sm text-sumi hover:border-ai focus-within:ring-2 focus-within:ring-ai/30">
              {status === "photos" ? "読み込んでいます" : "写真を選ぶ"}
              <input type="file" accept="image/*" multiple className="sr-only" onChange={addPhotos} disabled={status !== "idle"} />
            </label>
          )}
        </div>
        {errorText("photos")}
      </div>

      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          id="c-privacy"
          checked={privacy}
          onChange={(e) => setPrivacy(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-sumi"
          {...invalid("privacy")}
        />
        <label htmlFor="c-privacy" className="cursor-pointer text-sm leading-relaxed text-sumi/75">
          <Link href="/privacy" className="text-ai underline underline-offset-4">
            プライバシーポリシー
          </Link>
          に同意します
        </label>
      </div>
      {errorText("privacy")}

      {/* 人には見えない欄。自動の送信だけが埋める */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="c-confirm-note">確認用（入力しないでください）</label>
        <input id="c-confirm-note" type="text" tabIndex={-1} autoComplete="off" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {failure && (
        <div role="alert" className="border border-do/40 bg-do/5 p-4 text-sm leading-relaxed text-do">
          {failure}
          <span className="mt-1 block text-sumi/75">
            お電話（
            <a href={TEL_HREF} className="whitespace-nowrap underline">
              {SITE_TEL}
            </a>
            ）か、メール（
            <a href={`mailto:${SITE_EMAIL}`} className="whitespace-nowrap underline">
              {SITE_EMAIL}
            </a>
            ）でもご相談いただけます。
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={status !== "idle"}
        className="w-full bg-kincya-ink py-4 text-base tracking-wider text-white transition-colors duration-300 hover:bg-do disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "sending" ? "送信しています" : "この内容で送る"}
      </button>
      <p className="text-center text-xs leading-relaxed text-sumi/60">
        <span className="inline-block">現地確認とお見積もりは無料です。</span>
        <span className="inline-block">見積もりのあとで、お断りいただいても構いません。</span>
      </p>
    </form>
  );
}
