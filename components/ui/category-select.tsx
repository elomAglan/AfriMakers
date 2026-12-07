"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Check,
  CodeXml,
  GraduationCap,
  HeartPulse,
  Shapes,
  Sprout,
  Sun,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { CATEGORIES } from "@/lib/data";
import type { ProjectCategory } from "@/types/project";

/* -------------------------------------------------------------------------- */
/*  Icône et description par catégorie                                        */
/* -------------------------------------------------------------------------- */
const CATEGORY_META: Record<ProjectCategory, { icon: LucideIcon; description: string }> = {
  Fintech: { icon: Wallet, description: "Paiements, banque, blockchain" },
  AgriTech: { icon: Sprout, description: "Agriculture, élevage, IoT" },
  HealthTech: { icon: HeartPulse, description: "Santé, télémédecine, IA médicale" },
  DevTools: { icon: CodeXml, description: "Outils pour développeurs" },
  EdTech: { icon: GraduationCap, description: "Éducation, apprentissage" },
  "Énergie & Climat": { icon: Sun, description: "Énergie, climat, durabilité" },
  Communauté: { icon: Users, description: "Réseaux, mentorat, social" },
  Autre: { icon: Shapes, description: "Vous ne trouvez pas votre catégorie ? Précisez-la." },
};

// "Autre" toujours en dernier, séparé des catégories du catalogue.
const OPTIONS: ProjectCategory[] = [...CATEGORIES.filter((c) => c !== "Autre"), "Autre"];

function CategoryIcon({ category, active = false }: { category: ProjectCategory; active?: boolean }) {
  const Icon = CATEGORY_META[category].icon;
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
        active ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-600"
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={2} />
    </span>
  );
}

type Props = {
  id?: string;
  value: ProjectCategory | "";
  onChange: (value: ProjectCategory | "") => void;
  hasError?: boolean;
};

export function CategorySelect({ id, value, onChange, hasError }: Props) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);


  // Ferme au clic extérieur
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // Navigation clavier
  useEffect(() => {
    if (!open) return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlighted((h) => Math.min(h + 1, OPTIONS.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((h) => Math.max(h - 1, 0));
      }
      if (e.key === "Enter" && highlighted >= 0) {
        e.preventDefault();
        onChange(OPTIONS[highlighted]);
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, highlighted, onChange]);

  return (
    <div ref={containerRef} className="relative">
      {/* Bouton déclencheur */}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setHighlighted(-1);
        }}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-left text-sm outline-none transition focus:ring-2 ${
          hasError
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : open
            ? "border-primary ring-2 ring-primary/20"
            : "border-gray-200 focus:border-primary focus:ring-primary/20"
        }`}
      >
        <span className="flex items-center gap-2">
          {value ? (
            <>
              <CategoryIcon category={value} active />
              <span className="font-medium text-gray-900">{value}</span>
            </>
          ) : (
            <span className="text-gray-400">Sélectionnez une catégorie</span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Menu */}
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-labelledby={id}
          tabIndex={-1}
          className="absolute z-20 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
        >
          {OPTIONS.map((cat, i) => {
            const meta = CATEGORY_META[cat];
            const isSelected = cat === value;
            const isHighlighted = i === highlighted;
            return (
              <li
                key={cat}
                // Trait de séparation avant "Autre"
                {...(cat === "Autre" ? { "data-other": "" } : {})}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlighted(i)}
                onClick={() => {
                  onChange(cat);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition data-other:mt-1 data-other:border-t data-other:border-gray-100 data-other:rounded-t-none data-other:pt-3 ${
                  isHighlighted ? "bg-orange-50" : "hover:bg-gray-50"
                }`}
              >
                <CategoryIcon category={cat} active={isSelected || isHighlighted} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={`text-sm font-medium ${
                        isSelected ? "text-primary" : "text-gray-900"
                      }`}
                    >
                      {cat}
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 shrink-0 text-primary" />
                    )}
                  </span>
                  <span className="block text-xs text-gray-400">
                    {meta.description}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}