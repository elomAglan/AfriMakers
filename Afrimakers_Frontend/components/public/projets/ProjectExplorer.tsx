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

      <div className="-mx-5 mt-4 flex items-center gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:px-0">
        <button
          onClick={() => setCategory("Toutes les catégories")}
          className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition ${
            category === "Toutes les catégories"
              ? "border-[#0C111D] bg-[#0C111D] text-white"
              : "border-[#EAECF0] bg-white text-[#475467] hover:border-[#FF6154] hover:text-[#FF6154]"
          }`}
        >
          Tous les projets{" "}
          <span
            className={`ml-1 rounded-md px-1.5 py-0.5 text-[11px] ${
              category === "Toutes les catégories" ? "bg-white/20" : "bg-[#F2F4F7]"
            }`}
          >
            {projects.length}
          </span>
        </button>

        {CATEGORIES.map((cat) => {
          const count = projects.filter((p) => p.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition ${
                category === cat
                  ? "border-[#0C111D] bg-[#0C111D] text-white"
                  : "border-[#EAECF0] bg-white text-[#475467] hover:border-[#FF6154] hover:text-[#FF6154]"
              }`}
            >
              {cat}{" "}
              <span
                className={`ml-1 rounded-md px-1.5 py-0.5 text-[11px] ${
                  category === cat ? "bg-white/20" : "bg-[#F2F4F7]"
                }`}
              >
                {count}
              </span>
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