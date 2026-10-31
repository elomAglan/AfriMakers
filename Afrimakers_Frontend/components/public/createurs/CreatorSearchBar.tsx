'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X, RotateCcw, ChevronDown, Check } from 'lucide-react';

type Country = { code: string; name: string; flag: string };

interface CreatorSearchBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  country: string;
  onCountryChange: (v: string) => void;
  onReset: () => void;
}

export function CreatorSearchBar({
  search,
  onSearchChange,
  country,
  onCountryChange,
  onReset,
}: CreatorSearchBarProps) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080';
    fetch(`${base}/v1/countries`)
      .then((r) => r.json())
      .then((data: Country[]) => setCountries(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const filtered = countries.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher un créateur, une compétence..."
          className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-12 text-sm text-gray-700 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        {search && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="Effacer la recherche"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div ref={rootRef} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {country === 'all' ? 'Tous les pays' : `${countries.find((c) => c.name === country)?.flag ?? ''} ${country}`}
            <ChevronDown className="h-3 w-3" />
          </button>
          {open && (
            <div className="absolute z-20 mt-2 w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher un pays..."
                className="mb-2 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                autoFocus
              />
              <ul className="max-h-48 overflow-y-auto">
                <li
                  onClick={() => { onCountryChange('all'); setOpen(false); setQuery(''); }}
                  className="cursor-pointer rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                >
                  Tous les pays
                </li>
                {filtered.map((c) => (
                  <li
                    key={c.code}
                    onClick={() => { onCountryChange(c.name); setOpen(false); setQuery(''); }}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-gray-50"
                  >
                    <span>{c.flag} {c.name}</span>
                    {country === c.name && <Check className="h-4 w-4 text-orange-500" />}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 md:ml-auto">
          <span className="text-xs text-gray-500">Populaires :</span>
          {['Python', 'Flutter', 'Figma', 'Next.js', 'USSD'].map((skill) => (
            <button
              key={skill}
              onClick={() => onSearchChange(skill)}
              className="rounded border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              {skill}
            </button>
          ))}
        </div>

        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900"
        >
          <RotateCcw className="h-3 w-3" />
          Réinitialiser
        </button>
      </div>
    </div>
  );
}
