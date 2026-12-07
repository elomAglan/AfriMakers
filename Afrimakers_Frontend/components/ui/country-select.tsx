"use client";

// components/ui/country-select.tsx — choix d'un pays africain avec recherche
// (sans accents, par nom ou code ISO), navigation clavier et drapeaux.
// Même apparence que CategorySelect.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  AFRICAN_COUNTRIES,
  countryByCode,
  type AfricanCountry,
} from "@/lib/african-countries";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Une entrée de la liste ; `count` s'affiche à droite (ex. nombre de créateurs). */
export type CountryItem = AfricanCountry & { count?: number };

function search(items: CountryItem[], query: string): CountryItem[] {
  const q = normalize(query);
  if (!q) return items;
  const starts: CountryItem[] = [];
  const contains: CountryItem[] = [];
  for (const country of items) {
    const key = normalize(country.name);
    if (key.startsWith(q) || country.code.toLowerCase() === q)
      starts.push(country);
    else if (key.includes(q) || key.split(" ").some((w) => w.startsWith(q)))
      contains.push(country);
  }
  return [...starts, ...contains];
}

type Props = {
  id?: string;
  /** Code ISO alpha-2 (« SN ») ou "". */
  value: string;
  onChange: (code: string) => void;
  hasError?: boolean;
  /** Pays proposés en tête de liste (ex. celui du profil). */
  suggested?: string[];
  placeholder?: string;
  /** Ajoute en tête une option « vide » (valeur ""), ex. « Panafricain / non précisé ». */
  emptyLabel?: string;
  disabled?: boolean;
  /** id du message d'erreur ou d'aide associé. */
  describedBy?: string;
  /** Version compacte (formulaires denses). */
  size?: "md" | "sm";
  /** Liste à proposer (par défaut : les 54 pays africains). */
  items?: CountryItem[];
  /** Affiche le code ISO à droite de chaque pays. */
  showCode?: boolean;
  /** Classes du bouton (remplace la largeur et l'espacement par défaut). */
  triggerClassName?: string;
  /** Classes de position/largeur du panneau (par défaut : largeur du champ). */
  panelClassName?: string;
  /** Classes du conteneur (ex. largeur dans une barre de filtres). */
  className?: string;
  /** Libellé accessible quand aucun <label> n'est associé. */
  ariaLabel?: string;
};

const NONE_CODE = "";

export function CountrySelect({
  id,
  value,
  onChange,
  hasError,
  suggested = [],
  placeholder = "Sélectionnez un pays",
  emptyLabel,
  disabled,
  describedBy,
  size = "md",
  items = AFRICAN_COUNTRIES,
  showCode = true,
  triggerClassName,
  panelClassName = "inset-x-0",
  className = "",
  ariaLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);
  const [atEnd, setAtEnd] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  // Recherche inutile sur une liste courte (ex. filtre à 2-3 pays).
  const searchable = items.length > 8;

  const selected =
    items.find((c) => c.code === value) ??
    (items === AFRICAN_COUNTRIES ? countryByCode(value) : undefined);

  // Sans recherche : suggestions en tête, puis tous les pays.
  const defaults = useMemo(() => {
    const top = suggested
      .map((code) => items.find((c) => c.code === code))
      .filter(
        (c, i, arr): c is CountryItem =>
          !!c && arr.findIndex((x) => x?.code === c.code) === i,
      );
    const rest = items.filter((c) => !top.some((t) => t.code === c.code));
    const none: CountryItem[] = emptyLabel
      ? [{ code: NONE_CODE, name: emptyLabel, flag: "🌍" }]
      : [];
    return {
      options: [...none, ...top, ...rest],
      suggestedCount: top.length,
      offset: none.length,
    };
  }, [suggested, emptyLabel, items]);
  const { options, suggestedCount, offset } = query.trim()
    ? { options: search(items, query), suggestedCount: 0, offset: 0 }
    : defaults;
  const currentCode = selected?.code ?? NONE_CODE;

  function openMenu() {
    setQuery("");
    setAtEnd(false);
    const idx = defaults.options.findIndex((c) => c.code === currentCode);
    setHighlighted(idx >= 0 ? idx : 0);
    setOpen(true);
  }

  function close(focusTrigger = true) {
    setOpen(false);
    if (focusTrigger) triggerRef.current?.focus();
  }

  function choose(c: CountryItem) {
    onChange(c.code);
    close();
  }

  // Ferme au clic extérieur.
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Focus sur la recherche à l'ouverture, et panneau ramené à l'écran (mobile).
  useEffect(() => {
    if (!open) return;
    (searchable ? inputRef.current : panelRef.current)?.focus({
      preventScroll: true,
    });
    panelRef.current?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement à l'ouverture
  }, [open]);

  // Pas de dégradé quand toute la liste tient dans le panneau.
  useEffect(() => {
    const el = listRef.current;
    if (open && el)
      setAtEnd(el.scrollTop + el.clientHeight >= el.scrollHeight - 4);
  }, [open, options.length]);

  // Garde l'option surlignée visible, en ne faisant défiler que la liste (pas la page).
  useEffect(() => {
    const list = listRef.current;
    if (!open || !list) return;
    const el = list.querySelector<HTMLElement>(`[data-index="${highlighted}"]`);
    if (!el) return;
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 4;
    else if (
      el.offsetTop + el.offsetHeight >
      list.scrollTop + list.clientHeight
    )
      list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 4;
  }, [highlighted, open]);

  function onInputKey(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((h) => Math.min(h + 1, options.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (options[highlighted]) choose(options[highlighted]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? close(false) : openMenu())}
        onKeyDown={(e) => {
          // Taper une lettre ouvre directement la recherche.
          if (
            searchable &&
            !open &&
            e.key.length === 1 &&
            /\p{L}/u.test(e.key)
          ) {
            e.preventDefault();
            openMenu();
            setQuery(e.key);
            setHighlighted(0);
          } else if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            openMenu();
          }
        }}
        className={`flex items-center justify-between gap-2 rounded-xl border bg-white text-left text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          triggerClassName ??
          `w-full ${size === "sm" ? "px-3 py-2.5" : "px-4 py-3"}`
        } ${
          hasError
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : open
              ? "border-primary ring-2 ring-primary/20"
              : "border-gray-200 focus:border-primary focus:ring-primary/20"
        }`}
      >
        {selected ? (
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="text-lg leading-none" aria-hidden="true">
              {selected.flag}
            </span>
            <span className="truncate font-medium text-gray-900">
              {selected.name}
            </span>
          </span>
        ) : emptyLabel ? (
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="text-lg leading-none" aria-hidden="true">
              🌍
            </span>
            <span className="truncate text-gray-700">{emptyLabel}</span>
          </span>
        ) : (
          <span className="text-gray-400">{placeholder}</span>
        )}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          ref={panelRef}
          tabIndex={-1}
          onKeyDown={searchable ? undefined : onInputKey}
          className={`absolute ${panelClassName} z-30 mt-2 flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl ring-1 ring-black/5 outline-none`}
        >
          {searchable && (
            <div className="relative border-b border-gray-100 p-2">
              <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={
                  options[highlighted]
                    ? `${listId}-${options[highlighted].code || "none"}`
                    : undefined
                }
                aria-label="Rechercher un pays"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setAtEnd(false);
                  setHighlighted(0);
                }}
                onKeyDown={onInputKey}
                placeholder="Rechercher un pays…"
                className="w-full rounded-lg bg-gray-50 py-2 pl-9 pr-8 text-base outline-none sm:text-sm placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-primary/20"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Effacer la recherche"
                  onClick={() => {
                    setQuery("");
                    setHighlighted(0);
                    inputRef.current?.focus();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded p-0.5 text-gray-400 hover:text-gray-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {options.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-gray-500">
              Aucun pays ne correspond à « {query} ».
            </p>
          ) : (
            <div className="relative">
              <ul
                ref={listRef}
                id={listId}
                role="listbox"
                aria-label="Pays"
                onScroll={(e) => {
                  const el = e.currentTarget;
                  setAtEnd(
                    el.scrollTop + el.clientHeight >= el.scrollHeight - 4,
                  );
                }}
                // Hauteur bornée en style inline : ne dépend pas de la génération Tailwind.
                style={{ maxHeight: "min(16rem, 40vh)" }}
                className="relative overflow-y-auto overscroll-contain p-1"
              >
                {options.map((c, i) => {
                  const isSelected = c.code === currentCode;
                  return (
                    <li key={c.code || "none"} role="presentation">
                      {i === offset && offset > 0 && (
                        <div className="mx-2 my-1 border-t border-gray-100" />
                      )}
                      {i === offset && suggestedCount > 0 && (
                        <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                          Suggestion
                        </p>
                      )}
                      {i === offset + suggestedCount && suggestedCount > 0 && (
                        <p className="mt-1 border-t border-gray-100 px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                          Tous les pays
                        </p>
                      )}
                      <div
                        id={`${listId}-${c.code || "none"}`}
                        data-index={i}
                        role="option"
                        aria-selected={isSelected}
                        onMouseMove={() => setHighlighted(i)}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => choose(c)}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                          i === highlighted ? "bg-orange-50" : ""
                        }`}
                      >
                        <span
                          className="text-lg leading-none"
                          aria-hidden="true"
                        >
                          {c.flag}
                        </span>
                        <span
                          className={`flex-1 ${isSelected ? "font-semibold text-primary" : "text-gray-900"}`}
                        >
                          {c.name}
                        </span>
                        {c.count !== undefined && (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-gray-500">
                            {c.count}
                          </span>
                        )}
                        {showCode && c.code && (
                          <span className="text-[11px] font-medium text-gray-400">
                            {c.code}
                          </span>
                        )}
                        {isSelected && (
                          <Check className="h-4 w-4 shrink-0 text-primary" />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {/* Dégradé : indique qu'il reste des pays plus bas. */}
              {!atEnd && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white to-transparent"
                />
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-gray-100 bg-gray-50 px-3 py-2 text-[11px] text-gray-500">
            <span>
              {query.trim()
                ? `${options.length} résultat${options.length > 1 ? "s" : ""}`
                : `${items.length} pays`}
            </span>
            <span className="hidden truncate sm:inline">
              ↑↓ · Entrée · Échap
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
