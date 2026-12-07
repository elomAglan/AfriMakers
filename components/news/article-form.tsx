"use client";

// components/news/article-form.tsx — champs et règles communs au formulaire
// « Proposer une actualité » et à l'éditeur de la rédaction (mêmes limites que l'API).
import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { countryByCode } from "@/lib/african-countries";
import type { NewsArticle, NewsCategory, NewsVariant } from "@/types/news";
import { Markdown } from "@/components/ui/markdown";

export type Form = {
  title: string;
  excerpt: string;
  bodyMd: string;
  coverImageUrl: string;
  coverImageCaption: string;
  category: NewsCategory | "";
  countryCode: string;
  sourceName: string;
  sourceUrl: string;
  sourceVerified: boolean;
  variant: NewsVariant;
  badgeText: string;
};
export type Field = keyof Form;
export type Errors = Partial<Record<Field, string>>;

export const EMPTY_FORM: Form = {
  title: "",
  excerpt: "",
  bodyMd: "",
  coverImageUrl: "",
  coverImageCaption: "",
  category: "",
  countryCode: "",
  sourceName: "",
  sourceUrl: "",
  sourceVerified: false,
  variant: "default",
  badgeText: "",
};

export const LIMITS = { title: [10, 200], excerpt: [30, 500], bodyMd: 20_000, caption: 120, sourceName: 80, badge: 40 } as const;

/** Mêmes règles que l'API, pour répondre sans aller-retour. */
export const MESSAGES: Record<Field, string> = {
  title: `Le titre doit faire entre ${LIMITS.title[0]} et ${LIMITS.title[1]} caractères.`,
  excerpt: `Le résumé doit faire entre ${LIMITS.excerpt[0]} et ${LIMITS.excerpt[1]} caractères.`,
  bodyMd: "Le texte est limité à 20 000 caractères.",
  coverImageUrl: "L'image doit être une adresse commençant par http:// ou https://.",
  coverImageCaption: `La légende est limitée à ${LIMITS.caption} caractères.`,
  category: "Choisissez une catégorie.",
  countryCode: "Pays invalide.",
  sourceName: `Le nom de la source est limité à ${LIMITS.sourceName} caractères.`,
  sourceUrl: "Indiquez le lien de l'article d'origine (http:// ou https://).",
  sourceVerified: "",
  variant: "Style de carte invalide.",
  badgeText: `Le badge est limité à ${LIMITS.badge} caractères.`,
};

/** Nom des champs côté API → champ du formulaire. */
export const SERVER_FIELDS: Record<string, Field> = {
  title: "title",
  excerpt: "excerpt",
  body_md: "bodyMd",
  cover_image_url: "coverImageUrl",
  cover_image_caption: "coverImageCaption",
  category: "category",
  country_code: "countryCode",
  source_name: "sourceName",
  source_url: "sourceUrl",
  variant: "variant",
  badge_text: "badgeText",
};

export const FIELD_ORDER: Field[] = [
  "title",
  "excerpt",
  "bodyMd",
  "sourceUrl",
  "sourceName",
  "category",
  "countryCode",
  "coverImageUrl",
  "coverImageCaption",
  "badgeText",
];

export const len = (s: string) => [...s.trim()].length;
export const isHttpUrl = (s: string) => {
  try {
    const u = new URL(s.trim());
    return (u.protocol === "http:" || u.protocol === "https:") && !!u.host;
  } catch {
    return false;
  }
};

export function validate(f: Form): Errors {
  const e: Errors = {};
  if (len(f.title) < LIMITS.title[0] || len(f.title) > LIMITS.title[1]) e.title = MESSAGES.title;
  if (len(f.excerpt) < LIMITS.excerpt[0] || len(f.excerpt) > LIMITS.excerpt[1]) e.excerpt = MESSAGES.excerpt;
  if (len(f.bodyMd) > LIMITS.bodyMd) e.bodyMd = MESSAGES.bodyMd;
  if (!f.category) e.category = MESSAGES.category;
  if (!isHttpUrl(f.sourceUrl)) e.sourceUrl = MESSAGES.sourceUrl;
  if (len(f.sourceName) > LIMITS.sourceName) e.sourceName = MESSAGES.sourceName;
  if (f.coverImageUrl.trim() && !isHttpUrl(f.coverImageUrl)) e.coverImageUrl = MESSAGES.coverImageUrl;
  if (len(f.coverImageCaption) > LIMITS.caption) e.coverImageCaption = MESSAGES.coverImageCaption;
  if (len(f.badgeText) > LIMITS.badge) e.badgeText = MESSAGES.badgeText;
  return e;
}

export function previewArticle(f: Form, a: NewsArticle | null, fallbackDate: string): NewsArticle {
  const country = countryByCode(f.countryCode);
  return {
    id: a?.id ?? "apercu",
    slug: a?.slug ?? "apercu",
    title: f.title || "Titre de l'article",
    excerpt: f.excerpt || "Le résumé de l'article apparaîtra ici.",
    coverImageUrl: isHttpUrl(f.coverImageUrl) ? f.coverImageUrl : undefined,
    category: (f.category || "Startups") as NewsCategory,
    location: country?.name,
    countryFlag: country?.flag,
    publishedAt: a?.publishedAt ?? a?.createdAt ?? fallbackDate,
    readingTimeMinutes: 1,
    author: a?.author ?? { name: "Rédaction AfriMakers" },
    source: { name: f.sourceName || "Source", url: f.sourceUrl || "#" },
    variant: f.variant,
    badgeText: f.badgeText || undefined,
  };
}

/* -------------------------------------------------------------------------- */
/*  Champs                                                                    */
/* -------------------------------------------------------------------------- */

export function inputClass(invalid: boolean) {
  return `w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 ${
    invalid ? "border-red-300 focus:ring-red-200" : "border-gray-200 focus:border-transparent focus:ring-orange-300"
  }`;
}

export function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5">
      <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-500">{title}</h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function FieldBlock({
  id,
  label,
  required,
  hint,
  error,
  counter,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  counter?: [number, number];
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <label htmlFor={`f-${id}`} className="text-sm font-semibold text-gray-900">
          {label} {required && <span className="text-primary">*</span>}
        </label>
        {counter && (
          <span className={`text-[11px] tabular-nums ${counter[0] > counter[1] ? "font-semibold text-red-600" : "text-gray-400"}`}>
            {counter[0]}/{counter[1]}
          </span>
        )}
      </div>
      {children}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
      )}
    </div>
  );
}

export function BodyField({ value, error, onChange }: { value: string; error?: string; onChange: (v: string) => void }) {
  const [tab, setTab] = useState<"write" | "preview">("write");
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label htmlFor="f-bodyMd" className="text-sm font-semibold text-gray-900">
          Texte de l&apos;article
        </label>
        <div role="tablist" className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-semibold">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-md px-2.5 py-1 transition ${tab === t ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"}`}
            >
              {t === "write" ? "Écrire" : "Aperçu"}
            </button>
          ))}
        </div>
      </div>
      {tab === "write" ? (
        <textarea
          id="f-bodyMd"
          rows={12}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={"## Ce qu'il faut retenir\n\nDéveloppez l'information ici…"}
          className={`${inputClass(!!error)} resize-y font-mono text-[13px] leading-6`}
        />
      ) : (
        <div className="min-h-[18rem] rounded-xl border border-gray-200 bg-white p-4">
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-sm text-gray-400">Rien à afficher pour l&apos;instant.</p>
          )}
        </div>
      )}
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : (
        <p className="mt-1.5 text-xs text-gray-500">
          Facultatif. Mise en forme : <code className="rounded bg-gray-100 px-1">## Titre</code>,{" "}
          <code className="rounded bg-gray-100 px-1">**gras**</code>, <code className="rounded bg-gray-100 px-1">- liste</code>,{" "}
          <code className="rounded bg-gray-100 px-1">[lien](https://…)</code>
        </p>
      )}
    </div>
  );
}

export function CoverField({
  url,
  caption,
  errors,
  uploading,
  onUrl,
  onCaption,
  onFile,
}: {
  url: string;
  caption: string;
  errors: Errors;
  uploading: boolean;
  onUrl: (v: string) => void;
  onCaption: (v: string) => void;
  onFile: (f: File) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const hasImage = isHttpUrl(url);
  return (
    <>
      {hasImage ? (
        <div className="relative overflow-hidden rounded-xl border border-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="Couverture" className="aspect-video w-full object-cover" />
          <button
            type="button"
            onClick={() => onUrl("")}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/75"
          >
            <Trash2 className="h-3.5 w-3.5" /> Retirer
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex aspect-[3/1] w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-200 text-sm text-gray-500 transition hover:border-orange-300 hover:bg-orange-50/40 hover:text-orange-600 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
          {uploading ? "Envoi en cours…" : "Choisir une image (JPG, PNG ou GIF, 2 Mo max)"}
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
      <FieldBlock id="coverImageUrl" label="Ou adresse de l'image" error={errors.coverImageUrl}>
        <input
          id="f-coverImageUrl"
          type="url"
          value={url}
          onChange={(e) => onUrl(e.target.value)}
          placeholder="https://…"
          className={inputClass(!!errors.coverImageUrl)}
        />
      </FieldBlock>
      <FieldBlock
        id="coverImageCaption"
        label="Légende"
        error={errors.coverImageCaption}
        counter={[len(caption), LIMITS.caption]}
        hint="Crédit ou description de l'image."
      >
        <input
          id="f-coverImageCaption"
          value={caption}
          onChange={(e) => onCaption(e.target.value)}
          className={inputClass(!!errors.coverImageCaption)}
        />
      </FieldBlock>
    </>
  );
}
