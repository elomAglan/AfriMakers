'use client';

import { ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

interface CreatorPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLoadMore: () => void;
}

export function CreatorPagination({
  currentPage,
  totalPages,
  onPageChange,
  onLoadMore,
}: CreatorPaginationProps) {
  return (
    <div className="mt-8 flex flex-col items-center gap-6">
      <button
        onClick={onLoadMore}
        className="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
      >
        <ChevronDown className="h-4 w-4" />
        Charger plus de créateurs
      </button>

      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          aria-label="Page précédente"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {[1, 2, 3].map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`h-9 w-9 rounded-lg text-sm font-medium ${
              currentPage === p
                ? 'bg-primary text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        ))}
        <span className="px-1 text-gray-400">...</span>
        <button
          onClick={() => onPageChange(totalPages)}
          className="h-9 w-9 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          {totalPages}
        </button>

        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40"
          aria-label="Page suivante"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}