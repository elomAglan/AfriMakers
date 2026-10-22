'use client';

import { useMemo, useState } from 'react';
import { Creator } from '@/types/creator';
import { CreatorSearchBar } from './CreatorSearchBar';
import { CreatorGrid } from './CreatorGrid';
import { CreatorPagination } from './CreatorPagination';

interface CreatorExplorerProps {
  creators: Creator[];
  totalCount: number;
}

export function CreatorExplorer({ creators, totalCount }: CreatorExplorerProps) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);

  const PER_PAGE = 9;

  const filtered = useMemo(() => {
    return creators.filter((c) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q)) ||
        c.location.toLowerCase().includes(q);
      const matchCountry = country === 'all' || c.location.includes(country);
      const matchRole = role === 'all' || c.role.includes(role);
      return matchSearch && matchCountry && matchRole;
    });
  }, [creators, search, country, role]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const reset = () => {
    setSearch('');
    setCountry('all');
    setRole('all');
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <CreatorSearchBar
        search={search}
        onSearchChange={(v) => { setSearch(v); setPage(1); }}
        country={country}
        onCountryChange={(v) => { setCountry(v); setPage(1); }}
        role={role}
        onRoleChange={(v) => { setRole(v); setPage(1); }}
        onReset={reset}
      />

      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Affichage de{' '}
          <span className="font-semibold text-gray-900">
            {Math.min(paginated.length, PER_PAGE)} sur {totalCount}
          </span>{' '}
          créateurs répertoriés
        </p>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-gray-500">Trier par :</span>
          <button className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-1.5 font-medium text-gray-700 hover:bg-gray-50">
            Activité récente
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
            </svg>
          </button>
        </div>
      </div>

      <CreatorGrid creators={paginated} />

      <CreatorPagination
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
        onLoadMore={() => setPage((p) => Math.min(p + 1, totalPages))}
      />
    </div>
  );
}