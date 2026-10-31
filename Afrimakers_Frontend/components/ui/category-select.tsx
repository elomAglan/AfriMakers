"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { CATEGORIES } from "@/lib/data";
import type { ProjectCategory } from "@/types/project";

/* -------------------------------------------------------------------------- */
/*  Icônes par catégorie (emoji rapide, ou remplace par lucide)               */
/* -------------------------------------------------------------------------- */
const CATEGORY_META: Record<ProjectCategory, { emoji: string; description: string }> = {
  Fintech: { emoji: "💳", description: "Paiements, banque, blockchain" },
  AgriTech: { emoji: "🌾", description: "Agriculture, élevage, IoT" },
  HealthTech: { emoji: "🩺", description: "Santé, télémédecine, IA médicale" },
  DevTools: { emoji: "🛠️", description: "Outils pour développeurs" },
  EdTech: { emoji: "📚", description: "Éducation, apprentissage" },
  "Énergie & Climat": { emoji: "⚡", description: "Énergie, climat, durabilité" },
  Communauté: { emoji: "🤝", description: "Réseaux, mentorat, social" },
};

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

  const selected = value ? CATEGORY_META[value] : null;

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
        setHighlighted((h) => Math.min(h + 1, CATEGORIES.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((h) => Math.max(h - 1, 0));
      }
      if (e.key === "Enter" && highlighted >= 0) {
        e.preventDefault();
        onChange(CATEGORIES[highlighted]);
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
          {selected ? (
            <>
              <span className="text-base">{selected.emoji}</span>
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
          {CATEGORIES.map((cat, i) => {
            const meta = CATEGORY_META[cat];
            const isSelected = cat === value;
            const isHighlighted = i === highlighted;
            return (
              <li
                key={cat}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlighted(i)}
                onClick={() => {
                  onChange(cat);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 transition ${
                  isHighlighted ? "bg-orange-50" : "hover:bg-gray-50"
                }`}
              >
                <span className="mt-0.5 text-base">{meta.emoji}</span>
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