"use client";

// app/(public)/page.tsx
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Rocket } from "lucide-react";
import { CATEGORIES, COUNTRIES } from "@/lib/data";
import { catalogApi, type CatalogStats } from "@/lib/api";
import { cardToProject } from "@/lib/projects";
import { useLaunchVotes } from "@/lib/use-launch-votes";
import type { Project } from "@/types/project";
import Hero from "@/components/public/home/hero";
import ProjectFilters from "@/components/public/home/project-filters";
import TopProducts from "@/components/public/home/top-products";
import RecentProducts from "@/components/public/home/recent-products";
import LoadMore from "@/components/public/home/load-more";
import EmptyState from "@/components/public/home/empty-state";
import NewsSection from "@/components/public/home/news-section";
import CreatorCta from "@/components/public/home/sidebar/creator-cta";
import CountryTrends from "@/components/public/home/sidebar/country-trends";
import CharterCard from "@/components/public/home/sidebar/charter-card";
import NewsletterCard from "@/components/public/home/sidebar/newsletter-card";

/** Nombre de projets chargés sur l'accueil (la suite est sur /projets). */
const HOME_LIMIT = 30;
/** « Vedettes du mois » : projets lancés depuis moins de 30 jours, les plus votés. */
const FEATURED_WINDOW_MS = 30 * 24 * 3600 * 1000;
const FEATURED_COUNT = 5;

/** fresh : projets lancés dans la fenêtre « vedettes du mois ». */
type Loaded = { projects: Project[]; fresh: Set<string>; stats: CatalogStats };

export default function HomePage() {
  const [data, setData] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [country, setCountry] = useState("Tous");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [list, stats] = await Promise.all([catalogApi.list(HOME_LIMIT), catalogApi.stats()]);
        if (cancelled) return;
        const since = Date.now() - FEATURED_WINDOW_MS;
        setData({
          projects: list.items.map(cardToProject),
          fresh: new Set(
            list.items.filter((c) => new Date(c.launchDate ?? c.createdAt).getTime() >= since).map((c) => c.slug),
          ),
          stats,
        });
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const allProjects = useMemo(() => data?.projects ?? [], [data]);
  const votes = useLaunchVotes(allProjects);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesSearch =
        !q ||
        `${project.name} ${project.description} ${project.category} ${project.creator} ${project.city} ${project.country} ${project.tags.join(" ")}`
          .toLowerCase()
          .includes(q);
      const matchesCategory = category === "Tous" || project.category === category;
      const matchesCountry = country === "Tous" || project.country === country;
      return matchesSearch && matchesCategory && matchesCountry;
    });
  }, [allProjects, search, category, country]);

  const featured = useMemo(
    () =>
      filtered
        .filter((p) => p.votes > 0 && !!data?.fresh.has(p.slug))
        .sort((a, b) => b.votes - a.votes)
        .slice(0, FEATURED_COUNT),
    [filtered, data],
  );
  const recent = filtered.filter((p) => !featured.includes(p));

  function resetFilters() {
    setSearch("");
    setCategory("Tous");
    setCountry("Tous");
  }

  const catalogEmpty = data !== null && allProjects.length === 0;

  return (
    <main className="min-h-screen bg-[#F9FAFB] text-[#0C111D]">
      <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-8 lg:px-8">
        <Hero stats={data?.stats ?? null} />

        <ProjectFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          country={country}
          onCountryChange={setCountry}
          totalProjects={data?.stats.projects ?? 0}
          categories={CATEGORIES}
          countries={COUNTRIES}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Colonne gauche */}
          <div className="space-y-10">
            {data === null && !failed && <ListSkeleton />}

            {failed && (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-700">
                Impossible de charger les projets pour le moment. Réessayez dans un instant.
              </div>
            )}

            {catalogEmpty && <FirstProjectCta />}

            {featured.length > 0 && <TopProducts projects={featured} votes={votes} />}

            {recent.length > 0 && <RecentProducts projects={recent} votes={votes} />}

            {!catalogEmpty && data !== null && filtered.length === 0 && <EmptyState onReset={resetFilters} />}

            {data !== null && data.stats.projects > allProjects.length && filtered.length > 0 && <LoadMore />}
          </div>

          {/* Colonne droite */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <CreatorCta />
            <CountryTrends countries={data?.stats.topCountries ?? []} />
            <CharterCard />
            <NewsletterCard />
          </aside>
        </div>
      </div>

      <NewsSection />
    </main>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement des projets">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-[104px] animate-pulse rounded-2xl bg-white ring-1 ring-[#EAECF0]" />
      ))}
    </div>
  );
}

function FirstProjectCta() {
  return (
    <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-12 text-center">
      <Rocket className="mx-auto text-[#FF6154]" size={28} />
      <p className="mt-3 font-bold">Aucun projet publié pour l&apos;instant</p>
      <p className="mt-2 text-sm text-[#475467]">Soyez le premier à présenter votre projet à la communauté.</p>
      <Link
        href="/publier"
        className="mt-5 inline-flex rounded-xl bg-[#FF6154] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#E94F43]"
      >
        Publier un projet
      </Link>
    </div>
  );
}
