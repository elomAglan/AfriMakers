import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Creator } from '@/types/creator';

interface CreatorCardProps {
  creator: Creator;
}

// Couleurs des avatars sans photo : stables pour un même créateur.
const AVATAR_COLORS = [
  'bg-orange-100 text-orange-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
  'bg-amber-100 text-amber-700',
];

function colorFor(key: string) {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'
  );
}

export function CreatorAvatar({ creator, size = 'md' }: { creator: Creator; size?: 'md' | 'sm' }) {
  const dims = size === 'md' ? 'h-14 w-14 text-base' : 'h-10 w-10 text-xs';
  if (creator.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={creator.avatarUrl} alt="" className={`${dims} shrink-0 rounded-full object-cover ring-2 ring-white`} />;
  }
  return (
    <span
      aria-hidden
      className={`${dims} flex shrink-0 items-center justify-center rounded-full font-bold ring-2 ring-white ${colorFor(creator.id)}`}
    >
      {initialsOf(creator.name)}
    </span>
  );
}

export function CreatorCard({ creator }: CreatorCardProps) {
  const hasRole = creator.role && creator.role !== 'Créateur';

  return (
    <Link
      href={creator.profileHref}
      className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-5 transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500"
    >
      <div className="flex items-start gap-4">
        <CreatorAvatar creator={creator} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-gray-900 group-hover:text-orange-600">{creator.name}</h3>
          {creator.handle && creator.handle !== creator.name && (
            <p className="truncate text-xs text-gray-400">@{creator.handle}</p>
          )}
          <p className="mt-1 truncate text-sm text-gray-600">{hasRole ? creator.role : 'Créateur'}</p>
        </div>
      </div>

      {/* Bio : 2 lignes, ou une invitation discrète si le profil est vide */}
      <p className={`mt-4 line-clamp-2 min-h-10 text-sm leading-5 ${creator.bio ? 'text-gray-600' : 'italic text-gray-400'}`}>
        {creator.bio || "Ce créateur n'a pas encore rédigé sa présentation."}
      </p>

      {creator.skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {creator.skills.slice(0, 4).map((skill) => (
            <span key={skill} className="rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
              {skill}
            </span>
          ))}
          {creator.skills.length > 4 && (
            <span className="px-1 py-0.5 text-xs text-gray-400">+{creator.skills.length - 4}</span>
          )}
        </div>
      )}

      {/* Pousse le pied de carte en bas pour aligner les cartes d'une même rangée */}
      <div className="flex-1" />
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500">
        <span className="flex min-w-0 items-center gap-1.5">
          {creator.location ? (
            <>
              <span>{creator.countryFlag}</span>
              <span className="truncate">{creator.location}</span>
            </>
          ) : (
            <>
              <MapPin className="h-3.5 w-3.5" />
              <span>Pays non renseigné</span>
            </>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-1 font-semibold text-orange-600">
          Voir le profil
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
