"use client";

import { Search } from "lucide-react";
import type { ProjectCategory } from "@/types/project";

type CountryOption = { name: string; flag: string };

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  country: string;
  onCountryChange: (value: string) => void;
  totalProjects: number;
  categories: readonly ProjectCategory[];
  countries: readonly CountryOption[];
};

export default function ProjectFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  country,
  onCountryChange,
  totalProjects,
  categories,
  countries,
}: Props) {
  const pill = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition ${
      active
        ? "border-[#0C111D] bg-[#0C111D] text-white"
        : "border-[#EAECF0] bg-white text-[#475467] hover:border-[#FF6154] hover:text-[#FF6154]"
    }`;

  return (
    <section className="mt-6">
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#475467]"
        />
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Rechercher un projet, une technologie, un créateur, un pays..."
          className="h-12 w-full rounded-xl border border-[#EAECF0] bg-white pl-11 pr-4 text-sm outline-none focus:border-[#FF6154] focus:ring-2 focus:ring-orange-100"
        />
      </div>

      <div className="-mx-5 mt-4 flex items-center gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:px-0">
        <button
          onClick={() => onCategoryChange("Tous")}
          className={pill(category === "Tous")}
        >
          Tous les projets{" "}
          <span
            className={`ml-1 rounded-md px-1.5 py-0.5 text-[11px] ${
              category === "Tous" ? "bg-white/20" : "bg-[#F2F4F7]"
            }`}
          >
            {totalProjects}
          </span>
        </button>

        {categories.map((item) => (
          <button
            key={item}
            onClick={() => onCategoryChange(item)}
            className={pill(category === item)}
          >
            {item}
          </button>
        ))}

        <span className="mx-1 h-6 w-px shrink-0 bg-[#D0D5DD]" />

        {countries.map((item) => (
          <button
            key={item.name}
            onClick={() =>
              onCountryChange(country === item.name ? "Tous" : item.name)
            }
            className={pill(country === item.name)}
          >
            {item.flag} {item.name}
          </button>
        ))}
      </div>
    </section>
  );
}