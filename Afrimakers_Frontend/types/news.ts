// types/news.ts
export type NewsCategory =
  | 'Startups'
  | 'Financement'
  | 'Intelligence artificielle'
  | 'Fintech'
  | 'Technologie'
  | 'Innovation'
  | 'Evenements';

export interface NewsAuthor {
  name: string;
  handle?: string;
  avatarUrl?: string;
}

export interface NewsSource {
  name: string;
  url: string;
  /** Posé par la rédaction : filtre « Sources vérifiées uniquement ». */
  verified?: boolean;
}

/** Cycle de vie : pending → published | rejected, published ⇄ archived. */
export type NewsStatus = 'pending' | 'published' | 'rejected' | 'archived';

export type NewsVariant = 'default' | 'gradient' | 'alert';

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl?: string;
  coverImageCaption?: string;
  category: NewsCategory;
  location?: string;
  countryFlag?: string;
  publishedAt: string;
  readingTimeMinutes: number;
  author: NewsAuthor;
  source: NewsSource;
  isFeatured?: boolean;
  likesCount?: number;
  // Pour les cartes "Dépêches" (design varié)
  variant?: NewsVariant;
  badgeText?: string;
  // Champs renvoyés par l'API
  /** Code ISO du pays ; location/countryFlag en sont dérivés côté front. */
  countryCode?: string;
  /** Texte complet en Markdown (détail et édition uniquement). */
  bodyMd?: string;
  status?: NewsStatus;
  rejectionReason?: string;
  createdAt?: string;
}

/** Entrée du journal de la rédaction (qui a fait quoi). */
export interface NewsHistoryEntry {
  id: number;
  action: string;
  actor: NewsAuthor;
  changes?: Record<string, { from?: unknown; to?: unknown; changed?: boolean } | unknown>;
  createdAt: string;
}

export interface NewsFilterState {
  search: string;
  category: NewsCategory | 'Toutes';
  country: string;
  sourcesVerified: boolean;
  sortBy: 'recent' | 'popular';
}