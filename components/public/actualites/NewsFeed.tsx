'use client';

import { useMemo, useState } from 'react';
import { NewsArticle, NewsCategory } from '@/types/news';
import { NewsFilters } from './NewsFilters';
import { NewsGrid } from './NewsGrid';

interface NewsFeedProps {
  articles: NewsArticle[];
}

export function NewsFeed({ articles }: NewsFeedProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<NewsCategory | 'Toutes'>('Toutes');
  const [country, setCountry] = useState('all');
  const [sourcesVerified, setSourcesVerified] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'popular'>('recent');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    let result = articles.filter((a) => {
      const matchSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.author.name.toLowerCase().includes(q);
      const matchCat = category === 'Toutes' || a.category === category;
      const matchCountry = country === 'all' || a.location?.includes(country);
      const matchVerified = !sourcesVerified || !!a.source.name;
      return matchSearch && matchCat && matchCountry && matchVerified;
    });

    if (sortBy === 'popular') {
      result = [...result].sort((a, b) => (b.likesCount ?? 0) - (a.likesCount ?? 0));
    } else {
      result = [...result].sort(
        (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    }
    return result;
  }, [articles, search, category, country, sourcesVerified, sortBy]);

  return (
    <div className="space-y-6">
      <NewsFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        country={country}
        onCountryChange={setCountry}
        sourcesVerified={sourcesVerified}
        onSourcesVerifiedChange={setSourcesVerified}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        resultCount={filtered.length}
      />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Dépêches & Développements Récents</h2>
        <span className="text-xs text-gray-500">
          Mise à jour en direct via nos correspondants tech
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-8 text-center text-sm text-gray-600">
          Aucune actualité ne correspond à votre recherche.
        </div>
      ) : (
        <NewsGrid articles={filtered} />
      )}
    </div>
  );
}