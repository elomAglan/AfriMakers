'use client';

import { Search, X, ChevronDown, RotateCcw } from 'lucide-react';

interface CreatorSearchBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  country: string;
  onCountryChange: (v: string) => void;
  role: string;
  onRoleChange: (v: string) => void;
  onReset: () => void;
}

const POPULAR_SKILLS = ['Python', 'Flutter', 'Figma', 'Next.js', 'USSD', 'TensorFlow'];

export function CreatorSearchBar({
  search,
  onSearchChange,
  country,
  onCountryChange,
  role,
  onRoleChange,
  onReset,
}: CreatorSearchBarProps) {
  return (
    <div className="space-y-4 rounded-2xl border border-gray-100 bg-white p-4">
      {/* Barre de recherche */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Rechercher un créateur, une compétence (ex: Flutter, UI/UX, Aminata Diallo, Lagos)..."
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

      {/* Filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => onCountryChange(country === 'all' ? 'Sénégal' : 'all')}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {country === 'all' ? 'Tous les pays (24)' : country}
          <ChevronDown className="h-3 w-3" />
        </button>

        <button
          onClick={() => onRoleChange(role === 'all' ? 'Développeur' : 'all')}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {role === 'all' ? 'Tous les rôles' : role}
          <ChevronDown className="h-3 w-3" />
        </button>

        <div className="flex flex-wrap items-center gap-2 md:ml-auto">
          <span className="text-xs text-gray-500">Populaires :</span>
          {POPULAR_SKILLS.map((skill) => (
            <button
              key={skill}
              onClick={() => onSearchChange(skill)}
              className="rounded border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50"
            >
              {skill}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onReset}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900"
      >
        <RotateCcw className="h-3 w-3" />
        Réinitialiser
      </button>
    </div>
  );
}