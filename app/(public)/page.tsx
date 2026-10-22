"use client";

// app/(public)/page.tsx
import { useMemo, useState } from "react";
import { projects as allProjects, CATEGORIES, COUNTRIES } from "@/lib/data";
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

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Tous");
  const [country, setCountry] = useState("Tous");
  const [voted, setVoted] = useState<string[]>([]);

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
  }, [search, category, country]);

  const featured = filtered
    .filter((project) => project.featured)
    .sort((a, b) => b.votes - a.votes);
  const recent = filtered.filter((project) => !project.featured);

  function toggleVote(slug: string) {
    setVoted((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug]
    );
  }

  function resetFilters() {
    setSearch("");
    setCategory("Tous");
    setCountry("Tous");
  }

  return (
    <main className="min-h-screen bg-[#F9FAFB] text-[#0C111D]">
      <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-8 lg:px-8">
        <Hero />

        <ProjectFilters
          search={search}
          onSearchChange={setSearch}
          category={category}
          onCategoryChange={setCategory}
          country={country}
          onCountryChange={setCountry}
          totalProjects={allProjects.length}
          categories={CATEGORIES}
          countries={COUNTRIES}
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Colonne gauche */}
          <div className="space-y-10">
            {featured.length > 0 && (
              <TopProducts
                projects={featured}
                voted={voted}
                onVote={toggleVote}
              />
            )}

            {recent.length > 0 && (
              <RecentProducts
                projects={recent}
                voted={voted}
                onVote={toggleVote}
              />
            )}

            {filtered.length === 0 && <EmptyState onReset={resetFilters} />}

            {filtered.length > 0 && <LoadMore />}
          </div>

          {/* Colonne droite */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <CreatorCta />
            <CountryTrends />
            <CharterCard />
            <NewsletterCard />
          </aside>
        </div>
      </div>

      <NewsSection />
    </main>
  );
}
