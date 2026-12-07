// components/public/projets/ProjectExplorer.tsx
'use client';

// Explorateur pensé pour un gros catalogue :
// - filtres (recherche, catégorie, pays), tri et vue gardés dans l'URL :
//   on peut partager une recherche et le bouton « retour » fonctionne ;
// - compteurs des filtres calculés selon les autres filtres actifs ;
// - affichage progressif (« Afficher plus ») au lieu d'une grille infinie ;
// - vue liste compacte pour parcourir vite.
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowUp, LayoutGrid, List, MessageCircle, Search, X } from 'lucide-react';
import { CATEGORIES, flagOf, type Project } from '@/lib/data';
import { ProjectGrid } from './ProjectGrid';
import { EmptyState } from './EmptyState';
import { CountrySelect } from '@/components/ui/country-select';

const PAGE_SIZE = 12;

const SORTS = {
  populaires: 'Les plus votés',
  commentes: 'Les plus commentés',
  az: 'Ordre alphabétique',
} as const;
type SortId = keyof typeof SORTS;

type View = 'grille' | 'liste';

interface ProjectExplorerProps {
  projects: Project[];
}

// useSearchParams doit rester sous <Suspense> (cacheComponents).
export function ProjectExplorer(props: ProjectExplorerProps) {
  return (
    <Suspense fallback={<ExplorerSkeleton />}>
      <Explorer {...props} />
    </Suspense>
  );
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

function matchesQuery(p: Project, q: string) {
  if (!q) return true;
  const haystack = normalize(
    [p.name, p.description, p.creator, p.city, p.country, p.category, ...p.tags].join(' '),
  );
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function Explorer({ projects }: ProjectExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const query = params.get('q') ?? '';
  const category = params.get('categorie') ?? '';
  const country = params.get('pays') ?? '';
  const sort: SortId = (params.get('tri') as SortId) in SORTS ? (params.get('tri') as SortId) : 'populaires';
  const view: View = params.get('vue') === 'liste' ? 'liste' : 'grille';

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Saisie locale, envoyée à l'URL après une courte pause.
  const [draft, setDraft] = useState(query);
  const [lastQuery, setLastQuery] = useState(query);
  if (query !== lastQuery) {
    // L'URL a changé ailleurs (retour arrière, « Tout effacer ») : on resynchronise.
    setLastQuery(query);
    setDraft(query);
  }
  useEffect(() => {
    if (draft === query) return;
    const t = setTimeout(() => updateParams({ q: draft.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // Raccourcis : ⌘K / Ctrl+K ou « / » placent le curseur dans la recherche.
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select');
      if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const bySearch = useMemo(() => projects.filter((p) => matchesQuery(p, query)), [projects, query]);

  // Compteurs : chaque filtre compte selon les autres filtres actifs.
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of bySearch) {
      if (country && p.country !== country) continue;
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    return counts;
  }, [bySearch, country]);

  const countryOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of bySearch) {
      if (category && p.category !== category) continue;
      if (!p.country) continue;
      counts.set(p.country, (counts.get(p.country) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  }, [bySearch, category]);

  const results = useMemo(() => {
    const list = bySearch.filter(
      (p) => (!category || p.category === category) && (!country || p.country === country),
    );
    return list.sort((a, b) => {
      if (sort === 'commentes') return b.comments - a.comments;
      if (sort === 'az') return a.name.localeCompare(b.name, 'fr');
      return b.votes - a.votes;
    });
  }, [bySearch, category, country, sort]);

  // Pagination progressive, remise à zéro quand les filtres changent.
  const signature = `${query}|${category}|${country}|${sort}`;
  const [paging, setPaging] = useState({ signature, limit: PAGE_SIZE });
  const limit = paging.signature === signature ? paging.limit : PAGE_SIZE;
  const visible = results.slice(0, limit);

  const totalInCategory = (cat: string) => categoryCounts.get(cat) ?? 0;
  const allCount = [...categoryCounts.values()].reduce((a, b) => a + b, 0);
  const activeFilters = [
    query && { label: `« ${query} »`, clear: () => updateParams({ q: null }) },
    category && { label: category, clear: () => updateParams({ categorie: null }) },
    country && { label: `${flagOf(country)} ${country}`, clear: () => updateParams({ pays: null }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const resetAll = () => updateParams({ q: null, categorie: null, pays: null });

  return (
    <div className="space-y-5">
      {/* Barre d'outils collante : reste accessible en parcourant un long catalogue */}
      <div className="sticky top-20 z-20 -mx-4 space-y-3 border-b border-transparent bg-[#F9FAFB]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative block flex-1">
            <span className="sr-only">Rechercher un projet</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              ref={inputRef}
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Projet, technologie, créateur, ville…"
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-20 text-sm text-gray-700 placeholder:text-gray-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-orange-400 [&::-webkit-search-cancel-button]:hidden"
            />
            {draft ? (
              <button
                type="button"
                onClick={() => setDraft('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Effacer la recherche"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <kbd className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 rounded border border-gray-200 bg-gray-100 px-2 py-1 font-mono text-xs text-gray-500 sm:inline-flex">
                ⌘ K
              </kbd>
            )}
          </label>

          <div className="flex gap-2">
            <CountrySelect
              value={country}
              onChange={(name) => updateParams({ pays: name || null })}
              ariaLabel="Filtrer par pays"
              emptyLabel="Tous les pays"
              showCode={false}
              items={countryOptions.map(([name, count]) => ({ code: name, name, flag: flagOf(name) || '🌍', count }))}
              className="min-w-0 flex-1 sm:w-44 sm:flex-none"
              triggerClassName="w-full px-3 py-3 text-gray-700"
              panelClassName="left-0 w-72 max-w-[calc(100vw-2rem)]"
            />
            <select
              value={sort}
              onChange={(e) => updateParams({ tri: e.target.value === 'populaires' ? null : e.target.value })}
              aria-label="Trier les projets"
              className="min-w-0 flex-1 rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-400 sm:w-48 sm:flex-none"
            >
              {Object.entries(SORTS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Catégories : défilement horizontal, celles sans résultat sont atténuées */}
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Catégories">
          <CategoryChip label="Tous" count={allCount} active={!category} onClick={() => updateParams({ categorie: null })} />
          {CATEGORIES.map((cat) => (
            <CategoryChip
              key={cat}
              label={cat}
              count={totalInCategory(cat)}
              active={category === cat}
              onClick={() => updateParams({ categorie: category === cat ? null : cat })}
            />
          ))}
        </div>
      </div>

      {/* Résumé + filtres actifs + choix de la vue */}
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 text-sm text-gray-500" aria-live="polite">
          <span className="font-semibold text-gray-900">{results.length}</span> projet{results.length > 1 ? 's' : ''}
        </p>
        {activeFilters.map((f) => (
          <button
            key={f.label}
            type="button"
            onClick={f.clear}
            className="inline-flex items-center gap-1 rounded-full bg-orange-50 py-1 pl-3 pr-2 text-xs font-medium text-orange-700 hover:bg-orange-100"
            aria-label={`Retirer le filtre ${f.label}`}
          >
            {f.label}
            <X className="h-3.5 w-3.5" />
          </button>
        ))}
        {activeFilters.length > 1 && (
          <button type="button" onClick={resetAll} className="text-xs font-medium text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline">
            Tout effacer
          </button>
        )}

        <div className="ml-auto flex rounded-lg border border-gray-200 bg-white p-0.5" role="group" aria-label="Affichage">
          {(
            [
              { id: 'grille', label: 'Grille', icon: LayoutGrid },
              { id: 'liste', label: 'Liste', icon: List },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => updateParams({ vue: id === 'grille' ? null : id })}
              aria-pressed={view === id}
              aria-label={`Affichage en ${label.toLowerCase()}`}
              className={`rounded-md p-1.5 transition ${view === id ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <EmptyState onReset={resetAll} />
      ) : (
        <>
          {view === 'grille' ? <ProjectGrid projects={visible} /> : <ProjectList projects={visible} />}

          {results.length > PAGE_SIZE && (
            <div className="flex flex-col items-center gap-3 pt-4">
              <p className="text-xs text-gray-500">
                {visible.length} sur {results.length} projets
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-orange-500 transition-all"
                  style={{ width: `${(visible.length / results.length) * 100}%` }}
                />
              </div>
              {visible.length < results.length && (
                <button
                  type="button"
                  onClick={() => setPaging({ signature, limit: limit + PAGE_SIZE })}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
                >
                  Afficher {Math.min(PAGE_SIZE, results.length - visible.length)} projets de plus
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CategoryChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  const empty = count === 0 && !active;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px]! font-semibold transition ${
        active
          ? 'border-[#0C111D] bg-[#0C111D] text-white'
          : empty
            ? 'border-[#EAECF0] bg-white text-gray-300 hover:text-gray-500'
            : 'border-[#EAECF0] bg-white text-[#475467] hover:border-[#FF6154] hover:text-[#FF6154]'
      }`}
    >
      {label}
      <span className={`ml-1.5 rounded-md px-1.5 py-0.5 text-[11px] ${active ? 'bg-white/20' : 'bg-[#F2F4F7]'}`}>{count}</span>
    </button>
  );
}

// Vue compacte : une ligne par projet, pour balayer beaucoup de résultats.
function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="divide-y divide-gray-100 overflow-hidden rounded-2xl border border-gray-100 bg-white">
      {projects.map((p) => (
        <li key={p.slug}>
          <Link href={`/projets/${p.slug}`} className="group flex items-center gap-4 px-4 py-3 transition hover:bg-gray-50">
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${p.color}`}>
              {p.initials}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate font-semibold text-gray-900 group-hover:text-orange-600">{p.name}</span>
                {p.badge && (
                  <span className="hidden shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600 sm:inline">
                    {p.badge}
                  </span>
                )}
              </span>
              <span className="block truncate text-sm text-gray-500">{p.description}</span>
            </span>
            <span className="hidden w-28 shrink-0 text-xs text-gray-500 md:block">{p.category}</span>
            <span className="hidden w-32 shrink-0 truncate text-xs text-gray-500 lg:block">
              {flagOf(p.country)} {p.country}
            </span>
            <span className="flex w-14 shrink-0 items-center justify-end gap-3 text-xs text-gray-500 sm:w-24">
              <span className="flex items-center gap-1 font-semibold text-gray-700">
                <ArrowUp className="h-3.5 w-3.5" />
                {p.votes}
              </span>
              <span className="hidden items-center gap-1 sm:flex">
                <MessageCircle className="h-3.5 w-3.5" />
                {p.comments}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ExplorerSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Chargement des projets">
      <div className="h-12 rounded-xl bg-gray-100" />
      <div className="flex gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-8 w-24 rounded-full bg-gray-100" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-64 rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
