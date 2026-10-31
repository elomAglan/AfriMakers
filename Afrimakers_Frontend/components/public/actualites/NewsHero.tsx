import Link from 'next/link';
import { Bookmark, Share2, ThumbsUp, ArrowUpRight } from 'lucide-react';
import { NewsArticle } from '@/types/news';

interface NewsHeroProps {
  article: NewsArticle;
}

export function NewsHero({ article }: NewsHeroProps) {
  return (
    <article className="grid gap-6 rounded-2xl border border-gray-100 bg-white p-4 lg:grid-cols-2 lg:gap-8 lg:p-6">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-200">
        {article.coverImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] text-white">
          <span className="rounded bg-black/60 px-2 py-1 backdrop-blur">
            ⚙ {article.coverImageCaption ?? 'Aperçu'}
          </span>
          <span className="rounded bg-black/60 px-2 py-1 backdrop-blur">
            AfriMakers Hub
          </span>
        </div>
      </div>

      {/* Contenu */}
      <div className="flex flex-col justify-center">
        <div className="mb-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-semibold uppercase text-orange-600">
            ⚡ À la une · Choix de la rédaction
          </span>
          <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-600">
            {article.category}
          </span>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <span>{article.countryFlag}</span>
            {article.location}
          </span>
          <span>·</span>
          <span>Panafricain</span>
          <span>·</span>
          <span className="flex items-center gap-1">
            🕒 Il y a {article.readingTimeMinutes}h
          </span>
        </div>

        <h2 className="mb-3 text-xl font-bold leading-tight text-gray-900 lg:text-2xl">
          {article.title}
        </h2>
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-gray-600">
          {article.excerpt}
        </p>

        <div className="mb-5 flex flex-wrap items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
            {article.source.name} <span className="text-gray-400">(Source vérifiée)</span>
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
            📖 Lire le résumé détaillé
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
            <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Sauvegarder">
              <Bookmark className="h-4 w-4" />
            </button>
            <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Partager">
              <Share2 className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-1 rounded-lg p-2 text-xs text-gray-400 hover:bg-gray-100 hover:text-gray-700">
              <ThumbsUp className="h-4 w-4" />
              {article.likesCount ?? 148}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}