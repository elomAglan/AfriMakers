// app/(public)/actualites/[slug]/page.tsx
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, ChevronRight, ShieldCheck } from 'lucide-react';
import type { NewsArticle } from '@/types/news';
import { categoryLabel, relativeTime, withLocation } from '@/lib/news';
import { Markdown } from '@/components/ui/markdown';
import { ShareButton } from '@/components/public/projets/detail/ShareButton';
import { NewsLikeButton } from '@/components/public/actualites/NewsLikeButton';
import { SERVER_API_BASE } from "@/lib/server-api";

const API = SERVER_API_BASE;

async function fetchArticle(slug: string): Promise<NewsArticle | null> {
  try {
    const res = await fetch(`${API}/v1/news/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    if (!res.ok) return null;
    return withLocation((await res.json()) as NewsArticle);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await fetchArticle(slug);
  if (!a) return { title: 'Actualité introuvable | AfriMakers' };
  return {
    title: `${a.title} | AfriMakers`,
    description: a.excerpt,
    openGraph: {
      title: a.title,
      description: a.excerpt,
      type: 'article',
      ...(a.coverImageUrl ? { images: [a.coverImageUrl] } : {}),
    },
  };
}

export default function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 lg:px-8">
      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>
    </main>
  );
}

function ArticleSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement de l'article" className="animate-pulse space-y-4">
      <div className="h-3 w-48 rounded bg-gray-200" />
      <div className="h-8 w-3/4 rounded bg-gray-200" />
      <div className="h-4 w-1/2 rounded bg-gray-100" />
      <div className="aspect-video rounded-2xl bg-gray-100" />
    </div>
  );
}

async function ArticleContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await fetchArticle(slug);
  if (!article) notFound();

  const author = article.author.name || article.author.handle || 'Rédaction AfriMakers';

  return (
    <article>
      <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">
          Accueil
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/actualites" className="hover:text-gray-900">
          Actualités
        </Link>
      </nav>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
        <span className="rounded-full bg-orange-50 px-2.5 py-1 font-semibold text-orange-600">
          {categoryLabel(article.category)}
        </span>
        <span>{article.location ? `${article.countryFlag ?? ''} ${article.location}` : 'Panafricain'}</span>
        <span>·</span>
        <span>Publié {relativeTime(article.publishedAt)}</span>
        <span>·</span>
        <span>{article.readingTimeMinutes} min de lecture</span>
      </div>

      <h1 className="text-2xl font-bold leading-tight text-gray-900 lg:text-4xl">{article.title}</h1>
      <p className="mt-4 text-base text-gray-600">{article.excerpt}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-gray-100 py-3 text-xs text-gray-500">
        <span>
          Par{' '}
          {article.author.handle ? (
            <Link href={`/createurs/${article.author.handle}`} className="font-medium text-gray-900 hover:text-orange-600">
              {author}
            </Link>
          ) : (
            <span className="font-medium text-gray-900">{author}</span>
          )}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <ShareButton
            title={article.title}
            path={`/actualites/${article.slug}`}
            className="!border-0 !px-2 !py-2 text-gray-500"
          />
          <NewsLikeButton articleId={article.id} initialCount={article.likesCount ?? 0} />
        </div>
      </div>

      {article.coverImageUrl && (
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.coverImageUrl} alt="" className="w-full rounded-2xl object-cover" />
          {article.coverImageCaption && (
            <figcaption className="mt-2 text-xs text-gray-500">{article.coverImageCaption}</figcaption>
          )}
        </figure>
      )}

      {article.bodyMd && (
        <div className="mt-8">
          <Markdown>{article.bodyMd}</Markdown>
        </div>
      )}

      <a
        href={article.source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-10 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 text-sm hover:border-orange-200"
      >
        {article.source.verified && <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />}
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-gray-500">
            Source{article.source.verified ? ' vérifiée par la rédaction' : ''}
          </span>
          <span className="block truncate font-medium text-gray-900">{article.source.name}</span>
        </span>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-gray-400" />
      </a>
    </article>
  );
}
