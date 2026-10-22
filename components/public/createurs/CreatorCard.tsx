import Link from 'next/link';
import { ArrowRight, FolderOpen } from 'lucide-react';
import { Creator } from '@/types/creator';

interface CreatorCardProps {
  creator: Creator;
}

export function CreatorCard({ creator }: CreatorCardProps) {
  const initials = creator.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-5 transition-shadow hover:shadow-md">
      {/* Header : avatar + infos + badge projets */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {creator.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={creator.avatarUrl}
              alt={creator.name}
              className="h-12 w-12 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600">
              {initials}
            </div>
          )}
          <div>
            <h3 className="text-sm font-bold text-gray-900">{creator.name}</h3>
            <p className="flex items-center gap-1 text-xs text-gray-500">
              <span>{creator.countryFlag}</span>
              {creator.location}
            </p>
          </div>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-medium text-gray-600">
          <FolderOpen className="h-3 w-3" />
          {creator.projectCount} projet{creator.projectCount > 1 ? 's' : ''}
        </span>
      </div>

      {/* Rôle */}
      <p className="mb-2 text-xs font-semibold text-orange-500">
        {creator.role}
      </p>

      {/* Bio */}
      <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-gray-500">
        {creator.bio}
      </p>

      {/* Skills */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {creator.skills.slice(0, 6).map((skill) => (
          <span
            key={skill}
            className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600"
          >
            {skill}
          </span>
        ))}
      </div>

      {/* Footer : projet lié + profil */}
      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
        <Link
          href={creator.linkedProject.href}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full border border-gray-300 text-[8px]">
            ●
          </span>
          {creator.linkedProject.name}
        </Link>
        <Link
          href={creator.profileHref}
          className="flex items-center gap-1 text-xs font-medium text-orange-500 hover:text-orange-600"
        >
          Voir le profil
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}