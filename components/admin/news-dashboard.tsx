"use client";

// components/admin/news-dashboard.tsx — Espace Rédaction : file de relecture
// et articles par statut.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Inbox, Plus, ShieldCheck, Star } from "lucide-react";
import { newsAdminApi, type NewsStats } from "@/lib/api";
import { STATUS_LABELS, STATUS_STYLES, categoryLabel, relativeTime, withLocation } from "@/lib/news";
import type { NewsArticle, NewsStatus } from "@/types/news";
import { EditorGate, currentToken } from "./editor-gate";

const TABS: NewsStatus[] = ["pending", "published", "archived", "rejected"];

const TAB_LABELS: Record<NewsStatus, string> = {
  pending: "À relire",
  published: "Publiées",
  archived: "Dépubliées",
  rejected: "Refusées",
};

const EMPTY: Record<NewsStatus, string> = {
  pending: "Aucune proposition à relire. Tout est à jour !",
  published: "Aucun article publié pour le moment.",
  archived: "Aucun article dépublié.",
  rejected: "Aucune proposition refusée.",
};

export function NewsDashboard() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-10 lg:px-8">
      <EditorGate>{(token) => <Dashboard token={token} />}</EditorGate>
    </main>
  );
}

function Dashboard({ token }: { token: string }) {
  const [tab, setTab] = useState<NewsStatus>("pending");
  const [stats, setStats] = useState<NewsStats | null>(null);
  const [items, setItems] = useState<NewsArticle[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(
    async (status: NewsStatus) => {
      setItems(null);
      setError(false);
      try {
        const t = currentToken(token);
        const [s, list] = await Promise.all([newsAdminApi.stats(t), newsAdminApi.list(t, status)]);
        setStats(s);
        setItems(list.map(withLocation));
      } catch {
        setError(true);
        setItems([]);
      }
    },
    [token],
  );

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!cancelled) await load(tab);
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [tab, load]);

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Rédaction</p>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Actualités</h1>
          <p className="mt-1 text-sm text-gray-500">
            Relisez les propositions de la communauté et gérez les articles publiés.
          </p>
        </div>
        <Link
          href="/admin/actualites/nouveau"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover sm:self-auto"
        >
          <Plus className="h-4 w-4" />
          Nouvel article
        </Link>
      </div>

      <div role="tablist" aria-label="Statut des articles" className="mt-6 grid grid-cols-4 border-b border-gray-200 sm:flex sm:gap-1">
        {TABS.map((s) => {
          const active = s === tab;
          const count = stats?.[s];
          return (
            <button
              key={s}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setTab(s)}
              className={`-mb-px flex min-w-0 flex-col items-center justify-center gap-1 border-b-2 px-1 py-2.5 text-[13px] font-semibold transition sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${
                active ? "border-primary text-gray-900" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {TAB_LABELS[s]}
              {count !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] tabular-nums sm:px-2 sm:text-xs ${
                    s === "pending" && count > 0 ? "bg-primary text-white" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <section role="tabpanel" className="mt-5">
        {items === null ? (
          <div className="space-y-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-2xl bg-gray-100" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center text-sm text-red-700">
            Impossible de charger les articles.{" "}
            <button type="button" onClick={() => load(tab)} className="font-semibold underline">
              Réessayer
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
            <Inbox className="h-8 w-8 text-gray-300" />
            <p className="mt-3 text-sm text-gray-500">{EMPTY[tab]}</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((a) => (
              <li key={a.id}>
                <ArticleRow article={a} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

function ArticleRow({ article: a }: { article: NewsArticle }) {
  const status = a.status ?? "pending";
  const when =
    status === "pending"
      ? `proposé ${relativeTime(a.createdAt ?? a.publishedAt)}`
      : a.publishedAt
        ? `publié ${relativeTime(a.publishedAt)}`
        : relativeTime(a.createdAt ?? "");

  return (
    <Link
      href={`/admin/actualites/${a.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-3 transition hover:border-gray-200 hover:shadow-sm sm:p-4"
    >
      <div className="hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100 sm:block">
        {a.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={a.coverImageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-orange-50 text-lg font-bold text-orange-300">
            {a.title.charAt(0)}
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
            {STATUS_LABELS[status]}
          </span>
          {a.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-orange-600">
              <Star className="h-3 w-3 fill-current" /> À la une
            </span>
          )}
          <span className="text-xs text-gray-400">{categoryLabel(a.category)}</span>
        </div>
        <p className="truncate text-sm font-semibold text-gray-900 group-hover:text-primary sm:text-base">{a.title}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-gray-500">
          {a.location && (
            <span>
              {a.countryFlag} {a.location}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            {a.source.verified && <ShieldCheck className="h-3 w-3 text-emerald-600" aria-label="Source vérifiée" />}
            {a.source.name}
          </span>
          <span>par {a.author.handle ? `@${a.author.handle}` : a.author.name}</span>
          <span className="text-gray-400">{when}</span>
        </p>
      </div>

      <ChevronRight className="h-5 w-5 shrink-0 text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-gray-500" />
    </Link>
  );
}
