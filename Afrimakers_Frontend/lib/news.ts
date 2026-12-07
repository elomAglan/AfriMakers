// lib/news.ts — utilitaires partagés par la page Actualités et l'espace Rédaction.
import { countryByCode } from "@/lib/african-countries";
import type { NewsArticle, NewsCategory, NewsStatus, NewsVariant } from "@/types/news";

/** Mêmes valeurs que la contrainte SQL côté API. */
export const NEWS_CATEGORIES: NewsCategory[] = [
  "Startups",
  "Financement",
  "Intelligence artificielle",
  "Fintech",
  "Technologie",
  "Innovation",
  "Evenements",
];

/** Libellé affiché (la valeur stockée reste « Evenements »). */
export function categoryLabel(c: string) {
  return c === "Evenements" ? "Événements" : c;
}

export const STATUS_LABELS: Record<NewsStatus, string> = {
  pending: "À relire",
  published: "Publiée",
  rejected: "Refusée",
  archived: "Dépubliée",
};

export const STATUS_STYLES: Record<NewsStatus, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-red-50 text-red-700 ring-red-200",
  archived: "bg-gray-100 text-gray-600 ring-gray-200",
};

export const VARIANT_OPTIONS: { value: NewsVariant; label: string; hint: string }[] = [
  { value: "default", label: "Standard", hint: "Fond violet sans image" },
  { value: "gradient", label: "Dégradé", hint: "Mise en avant douce" },
  { value: "alert", label: "Alerte", hint: "Fond orange, pour une info chaude" },
];

/** Journal de la rédaction : libellé de chaque action. */
export const ACTION_LABELS: Record<string, string> = {
  submitted: "a proposé l'actualité",
  created_published: "a créé et publié l'article",
  created_draft: "a créé le brouillon",
  edited: "a modifié",
  approved: "a publié",
  rejected: "a refusé",
  featured: "a mis à la une",
  unfeatured: "a retiré de la une",
  unpublished: "a dépublié",
  republished: "a republié",
};

export const FIELD_LABELS: Record<string, string> = {
  title: "le titre",
  excerpt: "le résumé",
  bodyMd: "le texte",
  coverImageUrl: "l'image",
  coverImageCaption: "la légende",
  category: "la catégorie",
  countryCode: "le pays",
  sourceName: "le nom de la source",
  sourceUrl: "le lien source",
  sourceVerified: "la vérification de la source",
  variant: "le style de carte",
  badgeText: "le badge",
};

/** Complète un article de l'API avec le nom et le drapeau du pays. */
export function withLocation(a: NewsArticle): NewsArticle {
  const country = countryByCode(a.countryCode);
  return country ? { ...a, location: country.name, countryFlag: country.flag } : a;
}

/** « il y a 3 h », « hier », « 12 déc. » */
export function relativeTime(iso: string, now = Date.now()) {
  const diff = Math.max(0, now - new Date(iso).getTime());
  const min = Math.floor(diff / 60_000);
  if (min < 1) return "à l'instant";
  if (min < 60) return `il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "hier";
  if (d < 7) return `il y a ${d} j`;
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}
