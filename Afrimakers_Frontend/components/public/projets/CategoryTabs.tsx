'use client';

import { CATEGORIES } from '@/lib/data';
import { ProjectCategory } from '@/types/project';

const TABS: (ProjectCategory | 'Toutes les catégories')[] = [
  'Toutes les catégories',
  ...CATEGORIES,
];

interface CategoryTabsProps {
  active: ProjectCategory | 'Toutes les catégories';
  onChange: (cat: ProjectCategory | 'Toutes les catégories') => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {TABS.map((cat) => {
        const isActive = active === cat;
        return (
          <button
            key={cat}
            onClick={() => onChange(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              isActive
                ? 'bg-gray-900 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}