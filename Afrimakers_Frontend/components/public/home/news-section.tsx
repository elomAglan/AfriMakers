"use client";

// components/public/home/news-section.tsx
import { useEffect, useState } from "react";
import Link from "next/link";
import { newsApi } from "@/lib/api";
import { categoryLabel } from "@/lib/news";
import type { NewsArticle } from "@/types/news";
import { ArrowRight, ArrowUpRight, Calendar, Clock, Newspaper } from "lucide-react";

const ACCENTS: Record<string, string> = {
  Startups: "bg-orange-50 text-[#FF6154]",
  Financement: "bg-emerald-50 text-emerald-700",
  "Intelligence artificielle": "bg-violet-50 text-violet-700",
  Fintech: "bg-sky-50 text-sky-700",
  Technologie: "bg-indigo-50 text-indigo-700",
  Innovation: "bg-amber-50 text-amber-700",
  Evenements: "bg-rose-50 text-rose-700",
};

/* -------------------------------------------------------------------------- */
/*  Carte article                                                              */
/* -------------------------------------------------------------------------- */

function NewsCard({ item }: { item: NewsArticle }) {
  const date = new Date(item.publishedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  return (
    <article className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white transition hover:-translate-y-1 hover:border-[#FF6154]/40 hover:shadow-lg">
      {/* Visuel */}
      <div
        className={`relative flex h-36 items-center justify-center overflow-hidden ${ACCENTS[item.category] ?? "bg-orange-50 text-[#FF6154]"}`}
      >
        {item.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.coverImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <>
            <span className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_45%),radial-gradient(circle_at_80%_0,white_0,transparent_40%)]" />
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
              <Newspaper size={26} />
            </span>
          </>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#0C111D]">
          {categoryLabel(item.category)}
        </span>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475467]">
          <span className="inline-flex items-center gap-1">
            <Calendar size={13} /> {date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {item.readingTimeMinutes} min
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug">
          {/* Le lien couvre toute la carte (pseudo-élément). */}
          <Link
            href={`/actualites/${item.slug}`}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[#FF6154] focus-visible:after:ring-2 focus-visible:after:ring-[#FF6154]/50"
          >
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#475467]">
          {item.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-[#EAECF0] pt-4">
          <span className="text-xs text-[#475467]">
            Source : <span className="font-medium text-[#0C111D]">{item.source.name}</span>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6154] group-hover:opacity-80"
          >
            Lire
            <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                    */
/* -------------------------------------------------------------------------- */

export default function NewsSection() {
  const [news, setNews] = useState<NewsArticle[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await newsApi.list({ limit: 3 });
        if (!cancelled) setNews(res.items);
      } catch {
        // Section masquée si l'API ne répond pas.
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Pas d'actualité publiée : la section n'apparaît pas.
  if (news.length === 0) return null;

  return (
    <section className="border-t border-[#D0D5DD] bg-white">
      <div className="mx-auto max-w-310 px-5 py-16 lg:px-8">
        {/* En-tête */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold text-[#FF6154]">
              Actualités de la communauté
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">
              Au cœur de l&apos;innovation
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#475467]">
              Analyses, retours d&apos;expérience et tendances de
              l&apos;écosystème numérique africain.
            </p>
          </div>
          <Link
            href="/actualites"
            className="inline-flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:border-[#FF6154] hover:text-[#FF6154]"
          >
            Toutes les actualités <ArrowRight size={16} />
          </Link>
        </div>

        {/* Grille : 3 cartes identiques */}
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {news.map((item) => (
            <NewsCard key={item.slug} item={item} />
          ))}
        </div>

        {/* CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-[#475467]">
            <strong className="text-[#0C111D]">Une actualité à partager ?</strong>{" "}
            Proposez un article ou un retour d&apos;expérience à la communauté.
          </p>
          <Link
            href="/actualites"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#FF6154] hover:opacity-80"
          >
            Proposer un article <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}