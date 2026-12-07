'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface ProjectPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onLoadMore: () => void;
}

export function ProjectPagination({
  currentPage,
  totalPages,
  onPageChange,
  onLoadMore,
}: ProjectPaginationProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 disabled:opacity-40"
        >
          <ChevronLeft className="w-4 h-4" />
          Précédent
        </button>

        {[1, 2, 3].map((p) => (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-9 h-9 rounded-lg text-sm font-medium ${
              currentPage === p
                ? 'bg-primary text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        ))}
        <span className="text-gray-400 px-1">...</span>
        <button
          onClick={() => onPageChange(totalPages)}
          className="w-9 h-9 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100"
        >
          {totalPages}
        </button>
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-gray-100 disabled:opacity-40"
        >
          Suivant
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <button
        onClick={onLoadMore}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
      >
        ⚡ Charger plus de projets
      </button>
    </div>
  );
}