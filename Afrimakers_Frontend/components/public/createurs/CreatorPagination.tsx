'use client';

import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

interface CreatorPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLoadMore: () => void;
}

type PageItem = number | 'ellipsis-start' | 'ellipsis-end';

// Toutes les pages si peu nombreuses, sinon : 1 … (page-1) page (page+1) … dernière
function getPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const items: PageItem[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push('ellipsis-start');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < total - 1) items.push('ellipsis-end');

  items.push(total);
  return items;
}

export function CreatorPagination({
  currentPage,
  totalPages,
  onPageChange,
  onLoadMore,
}: CreatorPaginationProps) {
  // Une seule page : rien à paginer
  if (totalPages <= 1) return null;

  const items = getPageItems(currentPage, totalPages);

  return (
    <div className="mt-8 flex flex-col items-center gap-6">
      {currentPage < totalPages && (
        <button
          onClick={onLoadMore}
          className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <ChevronDown className="h-4 w-4" />
          Charger plus de créateurs
        </button>
      )}

      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {items.map((item) =>
          typeof item === 'number' ? (
            <button
              key={item}
              onClick={() => onPageChange(item)}
              aria-current={currentPage === item ? 'page' : undefined}
              className={`h-9 w-9 rounded-lg text-sm font-medium ${
                currentPage === item
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {item}
            </button>
          ) : (
            <span key={item} className="px-1 text-gray-400">
              ...
            </span>
          )
        )}

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          aria-label="Page suivante"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </div>
  );
}