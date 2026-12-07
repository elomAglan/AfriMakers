"use client";

import { Search, ChevronDown, LayoutGrid, List, ListFilter } from "lucide-react";
import type { ProjectStatus } from "@/types/project";

export type SortOption = "recent" | "popular" | "az";
export type FilterOption = "all" | ProjectStatus;

type Props = {
  filter: FilterOption;
  onFilterChange: (v: FilterOption) => void;
  search: string;
  onSearchChange: (v: string) => void;
  sort: SortOption;
  onSortChange: (v: SortOption) => void;
  view: "list" | "grid";
  onViewChange: (v: "list" | "grid") => void;
  counts: { all: number; published: number; draft: number; archived: number };
};

const FILTERS: { id: FilterOption; label: string }[] = [
  { id: "all", label: "Tous" },
  { id: "published", label: "Publiés" },
  { id: "draft", label: "Brouillons" },
];

export function MyProjectsToolbar({
  filter,
  onFilterChange,
  search,
  onSearchChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  counts,
}: Props) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {/* Filtres statut */}
      <div className="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => {
          const isActive = filter === f.id;
          const count = counts[f.id] ?? 0;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onFilterChange(f.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                isActive
                  ? "bg-gray-900 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
              }`}
            >
              {f.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? "bg-white/20" : "bg-gray-100 text-gray-500"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Recherche */}
      <div className="relative min-w-[200px] flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Filtrer mes projets..."
          className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Tri */}
      <div className="relative">
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm font-medium text-gray-700 outline-none focus:border-primary"
        >
          <option value="recent">Plus récents</option>
          <option value="popular">Plus populaires</option>
          <option value="az">A → Z</option>
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      </div>

      {/* Vue */}
      <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 bg-white">
        <button
          type="button"
          onClick={() => onViewChange("grid")}
          aria-pressed={view === "grid"}
          className={`p-2 ${
            view === "grid" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onViewChange("list")}
          aria-pressed={view === "list"}
          className={`p-2 ${
            view === "list" ? "bg-gray-900 text-white" : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <List className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}