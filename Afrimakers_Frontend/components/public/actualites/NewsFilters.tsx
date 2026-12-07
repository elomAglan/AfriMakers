'use client';

import { Search, X, ShieldCheck } from 'lucide-react';
import { categoryLabel } from '@/lib/news';
import { NewsCategory } from '@/types/news';

const CATEGORIES: (NewsCategory | 'Toutes')[] = [
  'Toutes',
  'Startups',
  'Financement',
  'Intelligence artificielle',
  'Fintech',
  'Technologie',
  'Innovation',
  'Evenements',
];

interface NewsFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  category: NewsCategory | 'Toutes';
  onCategoryChange: (c: NewsCategory | 'Toutes') => void;
  country: string;
  onCountryChange: (v: string) => void;
  /** Pays présents dans les articles : { code, label } (drapeau + nom). */
  countries: { code: string; label: string }[];
  sourcesVerified: boolean;
  onSourcesVerifiedChange: (v: boolean) => void;
  sortBy: 'recent' | 'popular';
  onSortByChange: (v: 'recent' | 'popular') => void;
  resultCount: number;
}

export function NewsFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  country,
  onCountryChange,
  countries,
  sourcesVerified,
  onSourcesVerifiedChange,
  sortBy,
  onSortByChange,
  resultCount,
}: NewsFiltersProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4">
      {/* Recherche */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher une actualité par titre, mot-clé, startup..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Effacer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Catégories */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => onCategoryChange(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                active
                  ? 'bg-gray-900 text-white'
                  : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat === 'Toutes' ? cat : categoryLabel(cat)}
            </button>
          );
        })}
      </div>

      {/* Filtres secondaires */}
      <div className="flex flex-wrap items-center gap-3">
        {countries.length > 0 && (
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            aria-label="Filtrer par pays"
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
          >
            <option value="all">Tous les pays africains</option>
            {countries.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
        )}

        <button
          onClick={() => onSourcesVerifiedChange(!sourcesVerified)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
            sourcesVerified
              ? 'border-orange-300 bg-orange-50 text-orange-600'
              : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Sources vérifiées uniquement
        </button>

        <select
          value={sortBy}
          onChange={(e) => onSortByChange(e.target.value as 'recent' | 'popular')}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
        >
          <option value="recent">Trier par : Plus récentes</option>
          <option value="popular">Trier par : Plus populaires</option>
        </select>

        <span className="ml-auto flex items-center gap-1.5 text-xs text-gray-500">
          <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
          {resultCount} actualité{resultCount > 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}