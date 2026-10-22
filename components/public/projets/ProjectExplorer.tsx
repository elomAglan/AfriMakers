// components/public/projets/ProjectExplorer.tsx
'use client';

import { useMemo, useState } from 'react';
import { Project, CATEGORIES } from '@/lib/data';
import { SearchBar } from './SearchBar';
import { ProjectGrid } from './ProjectGrid';

interface ProjectExplorerProps {
  projects: Project[];
}

export function ProjectExplorer({ projects }: ProjectExplorerProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Toutes les catégories');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return projects.filter((p) => {
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.creator.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      const matchCat =
        category === 'Toutes les catégories' || p.category === category;
      return matchSearch && matchCat;
    });
  }, [projects, search, category]);

  return (
    <div className="space-y-6">
      <SearchBar value={search} onChange={setSearch} />

      <div className="flex flex-wrap gap-2">
        {['Toutes les catégories', ...CATEGORIES].map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? 'bg-gray-900 text-white'
                  : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <p className="text-sm text-gray-500">
        <span className="font-semibold text-gray-900">{filtered.length}</span>{' '}
        projet{filtered.length > 1 ? 's' : ''} trouvé{filtered.length > 1 ? 's' : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-8 text-center text-sm text-gray-600">
          Aucun projet ne correspond à votre recherche.
        </div>
      ) : (
        <ProjectGrid projects={filtered} />
      )}
    </div>
  );
}