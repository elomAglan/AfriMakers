// components/public/home/news-section.tsx
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Calendar, Clock, Newspaper } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Données de démonstration                                                   */
/* -------------------------------------------------------------------------- */

type NewsItem = {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  author: string;
  accent: string;
};

const news: NewsItem[] = [
  {
    slug: "talents-africains-innovation-numerique",
    category: "Écosystème",
    title: "Les talents africains au cœur de l'innovation numérique",
    excerpt:
      "Panorama des créateurs qui transforment les usages tech sur le continent, des fintechs aux outils open-source.",
    date: "21 octobre 2026",
    readTime: "6 min",
    author: "Rédaction AfriMakers",
    accent: "bg-orange-50 text-[#FF6154]",
  },
  {
    slug: "visibilite-projet-numerique",
    category: "Entrepreneuriat",
    title: "Comment donner plus de visibilité à son projet numérique",
    excerpt:
      "Stratégies concrètes pour se faire remarquer : storytelling, communauté et premiers utilisateurs.",
    date: "18 octobre 2026",
    readTime: "5 min",
    author: "Awa Ndiaye",
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    slug: "outils-lancement-produit",
    category: "Développement",
    title: "Les outils qui facilitent le lancement d'un produit numérique",
    excerpt:
      "Sélection d'outils et de pratiques pour passer de l'idée au produit en un temps record.",
    date: "15 octobre 2026",
    readTime: "4 min",
    author: "Yannick Brou",
    accent: "bg-indigo-50 text-indigo-700",
  },
];

/* -------------------------------------------------------------------------- */
/*  Carte article                                                              */
/* -------------------------------------------------------------------------- */

function NewsCard({ item }: { item: NewsItem }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#EAECF0] bg-white transition hover:-translate-y-1 hover:border-[#FF6154]/40 hover:shadow-lg">
      {/* Visuel */}
      <div
        className={`relative flex h-36 items-center justify-center overflow-hidden ${item.accent}`}
      >
        <span className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,white_0,transparent_45%),radial-gradient(circle_at_80%_0,white_0,transparent_40%)]" />
        <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
          <Newspaper size={26} />
        </span>
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide">
          {item.category}
        </span>
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475467]">
          <span className="inline-flex items-center gap-1">
            <Calendar size={13} /> {item.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={13} /> {item.readTime}
          </span>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug">
          <Link href={`/actualites/${item.slug}`} className="hover:text-[#FF6154]">
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#475467]">
          {item.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-[#EAECF0] pt-4">
          <span className="text-xs text-[#475467]">
            Par <span className="font-medium text-[#0C111D]">{item.author}</span>
          </span>
          <Link
            href={`/actualites/${item.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF6154] hover:opacity-80"
          >
            Lire
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section                                                                    */
/* -------------------------------------------------------------------------- */

export default function NewsSection() {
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