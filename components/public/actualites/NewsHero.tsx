import Link from 'next/link';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { NewsArticle } from '@/types/news';
import { categoryLabel, relativeTime } from '@/lib/news';
import { ShareButton } from '@/components/public/projets/detail/ShareButton';
import { NewsLikeButton } from './NewsLikeButton';

interface NewsHeroProps {
  article: NewsArticle;
}

export function NewsHero({ article }: NewsHeroProps) {
  return (
    <article
      className={`grid gap-6 rounded-2xl border border-gray-100 bg-white p-4 lg:gap-8 lg:p-6 ${
        article.coverImageUrl ? 'lg:grid-cols-2' : ''
      }`}
    >
      {/* Image (aucun bloc vide si l'article n'en a pas) */}
      {article.coverImageUrl && (
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={article.coverImageUrl} alt={article.title} className="h-full w-full object-cover" />
          {article.coverImageCaption && (
            <div className="absolute bottom-3 left-3 right-3 text-[10px] text-white">
              <span className="rounded bg-black/60 px-2 py-1 backdrop-blur">{article.coverImageCaption}</span>
            </div>
          )}
        </div>
      )}

      {/* Contenu */}
      <div className="flex flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-semibold uppercase text-orange-600">
            {article.isFeatured ? '⚡ À la une · Choix de la rédaction' : 'Dernière actualité'}
          </span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
            {categoryLabel(article.category)}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            {article.location ? (
              <>
                <span>{article.countryFlag}</span>
                {article.location}
              </>
            ) : (
              'Panafricain'
            )}
          </span>
          <span>·</span>
          <span>Publié {relativeTime(article.publishedAt)}</span>
          <span>·</span>
          <span>{article.readingTimeMinutes} min de lecture</span>
        </div>

        <h2 className="mb-3 text-xl font-bold leading-tight text-gray-900 lg:text-2xl">
          {article.title}
        </h2>
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-gray-600">
          {article.excerpt}
        </p>

        <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            {article.source.verified ? (
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            )}
            {article.source.name}
            {article.source.verified && <span className="text-gray-400">(source vérifiée)</span>}
          </span>
          <span>·</span>
          <span>Proposé par {article.author.name}</span>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/actualites/${article.slug}`}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Lire l&apos;article
          </Link>
          <a
            href={article.source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Lire l&apos;article original
            <ArrowUpRight className="h-3 w-3" />
          </a>

          <div className="ml-auto flex items-center gap-1">
            <ShareButton
              title={article.title}
              path={`/actualites/${article.slug}`}
              className="!border-0 !px-2 !py-2 text-gray-500"
            />
            <NewsLikeButton articleId={article.id} initialCount={article.likesCount ?? 0} />
          </div>
        </div>
      </div>
    </article>
  );
}