'use client';

// Annuaire des créateurs, même logique que l'explorateur de projets :
// recherche, pays et tri gardés dans l'URL, compteurs réels, affichage
// progressif et état vide utile. Les filtres proposés ne listent que ce qui
// existe vraiment dans les données (pays présents, compétences renseignées).
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Search, SearchX, X } from 'lucide-react';
import { Creator } from '@/types/creator';
import { CreatorGrid } from './CreatorGrid';
import { CountrySelect } from '@/components/ui/country-select';

const PAGE_SIZE = 12;

const SORTS = {
  pertinence: 'Profils complets',
  az: 'Ordre alphabétique',
} as const;
type SortId = keyof typeof SORTS;

interface CreatorExplorerProps {
  creators: Creator[];
  totalCount: number;
}

// useSearchParams doit rester sous <Suspense> (cacheComponents).
export function CreatorExplorer(props: CreatorExplorerProps) {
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

function matchesQuery(c: Creator, q: string) {
  if (!q) return true;
  const haystack = normalize([c.name, c.handle ?? '', c.role, c.bio, c.location, ...c.skills].join(' '));
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

// Un profil renseigné (photo, bio, pays, rôle) donne plus envie de cliquer :
// on le montre en premier par défaut.
function completeness(c: Creator) {
  return (
    (c.avatarUrl ? 2 : 0) +
    (c.bio ? 2 : 0) +
    (c.location ? 1 : 0) +
    (c.role && c.role !== 'Créateur' ? 1 : 0) +
    (c.skills.length > 0 ? 1 : 0)
  );
}

function Explorer({ creators }: CreatorExplorerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const query = params.get('q') ?? '';
  const country = params.get('pays') ?? '';
  const sort: SortId = (params.get('tri') as SortId) in SORTS ? (params.get('tri') as SortId) : 'pertinence';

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
    setLastQuery(query);
    setDraft(query);
  }
  useEffect(() => {
    if (draft === query) return;
    const t = setTimeout(() => updateParams({ q: draft.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  // ⌘K / Ctrl+K ou « / » placent le curseur dans la recherche.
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

  const bySearch = useMemo(() => creators.filter((c) => matchesQuery(c, query)), [creators, query]);

  // Seuls les pays réellement présents, avec leur nombre de créateurs.
  const countryOptions = useMemo(() => {
    const counts = new Map<string, { flag: string; count: number }>();
    for (const c of bySearch) {
      if (!c.location) continue;
      const entry = counts.get(c.location) ?? { flag: c.countryFlag, count: 0 };
      entry.count += 1;
      counts.set(c.location, entry);
    }
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'));
  }, [bySearch]);

  // Compétences les plus fréquentes : affichées seulement si les profils en ont.
  const topSkills = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of creators) for (const s of c.skills) counts.set(s, (counts.get(s) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([s]) => s);
  }, [creators]);

  const results = useMemo(() => {
    const list = bySearch.filter((c) => !country || c.location === country);
    return list.sort((a, b) =>
      sort === 'az'
        ? a.name.localeCompare(b.name, 'fr')
        : completeness(b) - completeness(a) || a.name.localeCompare(b.name, 'fr'),
    );
  }, [bySearch, country, sort]);

  // Affichage progressif, remis à zéro quand les filtres changent.
  const signature = `${query}|${country}|${sort}`;
  const [paging, setPaging] = useState({ signature, limit: PAGE_SIZE });
  const limit = paging.signature === signature ? paging.limit : PAGE_SIZE;
  const visible = results.slice(0, limit);

  const activeFilters = [
    query && { label: `« ${query} »`, clear: () => updateParams({ q: null }) },
    country && { label: country, clear: () => updateParams({ pays: null }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const resetAll = () => updateParams({ q: null, pays: null });

  return (
    <div className="space-y-5">
      {/* Barre d'outils collante */}
      <div className="sticky top-20 z-20 -mx-4 space-y-3 bg-[#F9FAFB]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative block flex-1">
            <span className="sr-only">Rechercher un créateur</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
            <input
              ref={inputRef}
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Nom, rôle, compétence, pays…"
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
              items={countryOptions.map(([name, { flag, count }]) => ({ code: name, name, flag: flag || '🌍', count }))}
              className="min-w-0 flex-1 sm:w-48 sm:flex-none"
              triggerClassName="w-full px-3 py-3 text-gray-700"
              panelClassName="left-0 w-72 max-w-[calc(100vw-2rem)]"
            />
            <select
              value={sort}
              onChange={(e) => updateParams({ tri: e.target.value === 'pertinence' ? null : e.target.value })}
              aria-label="Trier les créateurs"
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

        {topSkills.length > 0 && (
          <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <span className="shrink-0 text-xs text-gray-500">Compétences :</span>
            {topSkills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => setDraft(skill)}
                className="shrink-0 rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:border-orange-300 hover:text-orange-600"
              >
                {skill}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Résumé + filtres actifs */}
      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-1 text-sm text-gray-500" aria-live="polite">
          <span className="font-semibold text-gray-900">{results.length}</span> créateur{results.length > 1 ? 's' : ''}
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
          <button
            type="button"
            onClick={resetAll}
            className="text-xs font-medium text-gray-500 underline-offset-2 hover:text-gray-900 hover:underline"
          >
            Tout effacer
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-orange-500">
            <SearchX className="h-6 w-6" />
          </span>
          <h2 className="mt-4 font-semibold text-gray-900">Aucun créateur ne correspond</h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Essayez un autre mot-clé ou élargissez la recherche à tous les pays.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Réinitialiser la recherche
          </button>
        </div>
      ) : (
        <>
          <CreatorGrid creators={visible} />

          {results.length > PAGE_SIZE && (
            <div className="flex flex-col items-center gap-3 pt-4">
              <p className="text-xs text-gray-500">
                {visible.length} sur {results.length} créateurs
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
                  Afficher {Math.min(PAGE_SIZE, results.length - visible.length)} créateurs de plus
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ExplorerSkeleton() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true" aria-label="Chargement des créateurs">
      <div className="h-12 rounded-xl bg-gray-100" />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-52 rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
