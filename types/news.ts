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
  avatarUrl?: string;
}

export interface NewsSource {
  name: string;
  url: string;
}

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
  variant?: 'default' | 'gradient' | 'alert';
  badgeText?: string;
}

export interface NewsFilterState {
  search: string;
  category: NewsCategory | 'Toutes';
  country: string;
  sourcesVerified: boolean;
  sortBy: 'recent' | 'popular';
}