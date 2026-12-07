import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import { NewsFeed } from '@/components/public/actualites/NewsFeed';
import { NewsCTA } from '@/components/public/actualites/NewsCTA';
import { NewsHero } from '@/components/public/actualites/NewsHero';
import { withLocation } from '@/lib/news';
import type { NewsArticle } from '@/types/news';
import { SERVER_API_BASE } from "@/lib/server-api";

const API = SERVER_API_BASE;

type NewsData = { articles: NewsArticle[]; featured: NewsArticle | null } | null;

/** Articles publiés + article à la une ; null si l'API ne répond pas. */
async function getNews(): Promise<NewsData> {
  try {
    const [listRes, featRes] = await Promise.all([
      fetch(`${API}/v1/news?limit=50`, { cache: 'no-store' }),
      fetch(`${API}/v1/news/featured`, { cache: 'no-store' }),
    ]);
    if (!listRes.ok) return null;
    const list = (await listRes.json()) as { items: NewsArticle[] };
    const featured = featRes.ok ? withLocation((await featRes.json()) as NewsArticle) : null;
    return { articles: list.items.map(withLocation), featured };
  } catch {
    return null;
  }
}

export const metadata = {
  title: "L'actualité tech africaine | AfriMakers",
  description:
    "Découvrez les dernières nouvelles des startups, des technologies et de l'innovation en Afrique. Sources vérifiées, dépêches et analyses.",
};

export default async function ActualitesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* En-tête */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold text-gray-900 lg:text-4xl">
            L&apos;actualit&eacute; tech africaine
          </h1>
          <p className="max-w-2xl text-sm text-gray-500">
            Découvrez les dernières nouvelles des startups, des technologies et de l&apos;innovation en Afrique.
          </p>
        </div>
        <Link
          href="/proposer-actualite"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Proposer une actualité
        </Link>
      </div>

      {/* Filtres + Feed */}
      <Suspense fallback={<NewsFeedSkeleton />}>
        <NewsFeedSection />
      </Suspense>

      {/* CTA bas de page */}
      <NewsCTA />
    </main>
  );
}

function NewsFeedSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
      <div className="h-6 w-64 animate-pulse rounded bg-gray-100" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}

async function NewsFeedSection() {
  const data = await getNews();

  if (!data) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-700">
        Impossible de charger les actualités pour le moment. Réessayez dans un instant.
      </div>
    );
  }

  // À la une : l'article choisi par la rédaction, sinon le plus récent.
  const featured = data.featured ?? data.articles[0] ?? null;
  const rest = featured ? data.articles.filter((a) => a.id !== featured.id) : data.articles;

  if (!featured) {
    return (
      <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center">
        <p className="font-bold text-gray-900">Aucune actualité publiée pour l&apos;instant</p>
        <p className="mt-2 text-sm text-gray-500">
          Vous avez repéré une info tech africaine ? Proposez-la à la rédaction.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <NewsHero article={featured} />
      {rest.length > 0 && <NewsFeed articles={rest} />}
    </div>
  );
}
