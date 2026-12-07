// lib/projects.ts — conversion des cartes projet de l'API vers le type Project
// utilisé par les composants (accueil, explorateur, créateurs).
import { countryByCode } from "@/lib/african-countries";
import type { ApiProductCard } from "@/lib/api";
import type { Project, ProjectCategory } from "@/types/project";

const KNOWN_CATEGORIES: ProjectCategory[] = [
  "Fintech",
  "AgriTech",
  "HealthTech",
  "DevTools",
  "EdTech",
  "Énergie & Climat",
  "Communauté",
  "Autre",
];

/** Couleurs des pastilles d'initiales, choisies de façon stable par projet. */
const PALETTE = [
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-indigo-100 text-indigo-700",
  "bg-teal-100 text-teal-700",
];

export function colorFor(key: string) {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function initialsOf(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

/** Les catégories inconnues (saisie libre « Autre ») sont rangées sous « Autre ». */
export function toCategory(c: string): ProjectCategory {
  // Insensible à la casse : « Agritech » (saisi librement) = « AgriTech ».
  const known = KNOWN_CATEGORIES.find((k) => k.toLowerCase() === c.trim().toLowerCase());
  return known ?? "Autre";
}

export function cardToProject(c: ApiProductCard): Project {
  return {
    slug: c.slug,
    name: c.name,
    description: c.tagline,
    badge: c.license === "Open Source" || c.isOpenSource ? "Open Source" : undefined,
    category: toCategory(c.category),
    tags: c.tags.slice(0, 3),
    creator: c.creator.displayName || c.creator.handle,
    initials: initialsOf(c.name),
    city: c.creator.city ?? "",
    country: countryByCode(c.countryCode)?.name ?? "",
    votes: c.votes,
    comments: c.comments,
    color: colorFor(c.slug),
    featured: false,
    launchId: c.launchId || undefined,
    logoUrl: c.logoUrl || undefined,
  };
}
