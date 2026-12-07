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
      const matchCountry = country === 'all' || a.countryCode === country;
      const matchVerified = !sourcesVerified || !!a.source.verified;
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

  const countries = useMemo(() => {
    const seen = new Map<string, string>();
    for (const a of articles) {
      if (a.countryCode && a.location && !seen.has(a.countryCode)) {
        seen.set(a.countryCode, `${a.countryFlag ?? ''} ${a.location}`.trim());
      }
    }
    return [...seen].map(([code, label]) => ({ code, label })).sort((x, y) => x.label.localeCompare(y.label, 'fr'));
  }, [articles]);

  return (
    <div className="space-y-6">
      <NewsFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        country={country}
        onCountryChange={setCountry}
        countries={countries}
        sourcesVerified={sourcesVerified}
        onSourcesVerifiedChange={setSourcesVerified}
        sortBy={sortBy}
        onSortByChange={setSortBy}
        resultCount={filtered.length}
      />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Dépêches &amp; développements récents</h2>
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