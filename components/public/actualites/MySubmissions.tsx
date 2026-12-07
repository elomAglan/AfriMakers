"use client";

// components/public/actualites/MySubmissions.tsx — suivi des actualités
// proposées par l'utilisateur connecté (en relecture, publiées, refusées…).
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, Loader2, Plus } from "lucide-react";
import { AUTH_CHANGED_EVENT, newsApi, tokenStore } from "@/lib/api";
import { STATUS_LABELS, STATUS_STYLES, categoryLabel, relativeTime, withLocation } from "@/lib/news";
import type { NewsArticle, NewsStatus } from "@/types/news";
import AuthTrigger from "@/components/auth/auth-trigger";

/** Libellés vus par l'auteur (« À relire » est le point de vue de la rédaction). */
const AUTHOR_LABELS: Record<NewsStatus, string> = { ...STATUS_LABELS, pending: "En relecture" };
const FILTERS: (NewsStatus | "all")[] = ["all", "pending", "published", "rejected", "archived"];

export function MySubmissions() {
  const [state, setState] = useState<"loading" | "signed-out" | "error" | "ready">("loading");
  const [items, setItems] = useState<NewsArticle[]>([]);
  const [filter, setFilter] = useState<NewsStatus | "all">("all");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setState("signed-out");
        return;
      }
      try {
        const res = await newsApi.mine(token);
        if (cancelled) return;
        setItems(res.map(withLocation));
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, []);

  const counts = useMemo(() => {
    const c: Partial<Record<NewsStatus, number>> = {};
    for (const a of items) if (a.status) c[a.status] = (c[a.status] ?? 0) + 1;
    return c;
  }, [items]);
  const shown = filter === "all" ? items : items.filter((a) => a.status === filter);

  const header = (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mes propositions</h1>
        <p className="mt-1 text-sm text-gray-500">Les actualités que vous avez envoyées à la rédaction.</p>
      </div>
      <Link
        href="/proposer-actualite"
        className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
      >
        <Plus className="h-4 w-4" /> Proposer une actualité
      </Link>
    </div>
  );

  if (state === "loading") {
    return (
      <div className="flex justify-center py-24 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Chargement" />
      </div>
    );
  }
  if (state === "signed-out") {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <p className="text-sm text-gray-600">Connectez-vous pour suivre vos propositions.</p>
        <AuthTrigger
          view="login"
          className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Se connecter
        </AuthTrigger>
      </div>
    );
  }
  if (state === "error") {
    return (
      <>
        {header}
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-700">
          Impossible de charger vos propositions. Réessayez dans un instant.
        </div>
      </>
    );
  }

  return (
    <>
      {header}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
          <p className="font-semibold text-gray-900">Vous n&apos;avez encore rien proposé</p>
          <p className="mt-2 text-sm text-gray-500">
            Repéré un lancement ou une levée de fonds en Afrique ? Partagez-le avec sa source.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filtrer par statut">
            {FILTERS.filter((f) => f === "all" || counts[f]).map((f) => {
              const active = filter === f;
              const n = f === "all" ? items.length : counts[f];
              return (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    active ? "bg-gray-900 text-white" : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {f === "all" ? "Toutes" : AUTHOR_LABELS[f]} ({n})
                </button>
              );
            })}
          </div>

          <ul className="space-y-3">
            {shown.map((a) => (
              <SubmissionRow key={a.id} article={a} />
            ))}
          </ul>
        </>
      )}
    </>
  );
}

function SubmissionRow({ article: a }: { article: NewsArticle }) {
  const status = a.status ?? "pending";
  return (
    <li className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <span className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
          {AUTHOR_LABELS[status]}
        </span>
        <span>{categoryLabel(a.category)}</span>
        {a.location && (
          <span>
            · {a.countryFlag} {a.location}
          </span>
        )}
        <span>· Proposée {relativeTime(a.createdAt ?? a.publishedAt)}</span>
      </div>

      <h2 className="mt-2 font-semibold text-gray-900">
        {status === "published" ? (
          <Link href={`/actualites/${a.slug}`} className="hover:text-primary">
            {a.title}
          </Link>
        ) : (
          a.title
        )}
      </h2>
      <p className="mt-1 line-clamp-2 text-sm text-gray-500">{a.excerpt}</p>

      {status === "rejected" && a.rejectionReason && (
        <p className="mt-3 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            <span className="font-semibold">Motif :</span> {a.rejectionReason}
          </span>
        </p>
      )}
      {status === "archived" && (
        <p className="mt-3 text-xs text-gray-500">Publiée puis retirée du site par la rédaction.</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
        {status === "published" && (
          <Link href={`/actualites/${a.slug}`} className="font-semibold text-primary hover:underline">
            Voir l&apos;article publié
          </Link>
        )}
        <a
          href={a.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-900"
        >
          {a.source.name} <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </li>
  );
}
