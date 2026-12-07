import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { NewsArticle } from '@/types/news';
import { categoryLabel } from '@/lib/news';

interface NewsCardProps {
  article: NewsArticle;
}

function formatDate(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
  if (diffHours < 1) return "À l'instant";
  if (diffHours < 24) return `Aujourd'hui, ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  if (diffHours < 48) return `Hier, ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function NewsCard({ article }: NewsCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition-shadow hover:shadow-md">
      {/* Visuel */}
      <div className="relative aspect-video overflow-hidden">
        {article.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverImageUrl}
            alt={article.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center ${
              article.variant === 'alert'
                ? 'bg-orange-50 text-orange-600'
                : 'bg-purple-50 text-purple-600'
            }`}
          >
            <span className="rounded-full border border-current px-3 py-1.5 text-[11px] font-medium">
              ⚡ {article.badgeText ?? 'Aperçu'}
            </span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2 text-[10px]">
          <span className="font-semibold uppercase tracking-wide text-gray-500">
            {categoryLabel(article.category)}
          </span>
          {article.location && (
            <span className="ml-auto flex items-center gap-1 text-gray-500">
              <span>{article.countryFlag}</span>
              {article.location}
            </span>
          )}
        </div>

        <h3 className="mb-2 line-clamp-2 text-sm font-bold leading-snug text-gray-900">
          {article.title}
        </h3>
        <p className="mb-3 line-clamp-3 text-xs leading-relaxed text-gray-500">
          {article.excerpt}
        </p>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3 text-[10px]">
          <span className="text-gray-400">{formatDate(article.publishedAt)}</span>
          <div className="flex items-center gap-2">
            <Link
              href={`/actualites/${article.slug}`}
              className="flex items-center gap-1 font-medium text-orange-500 hover:text-orange-600"
            >
              Lire la suite
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <span className="text-gray-300">|</span>
            <a
              href={article.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-gray-700"
            >
              {article.source.name} ↗
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}