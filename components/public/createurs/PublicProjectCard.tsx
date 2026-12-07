import Link from "next/link";
import { ArrowUp, MessageCircle } from "lucide-react";
import { flagOf } from "@/lib/data";
import type { PublicProjectCard as PublicProjectCardType } from "@/types/public-profile";

type Props = { project: PublicProjectCardType };

function launchLabel(iso?: string) {
  if (!iso) return "";
  return `Lancé en ${new Date(iso).toLocaleDateString("fr-FR", { month: "short", year: "numeric", timeZone: "UTC" })}`;
}

/** Carte projet du profil créateur : toute la carte mène à la fiche projet. */
export function PublicProjectCard({ project }: Props) {
  return (
    <Link
      href={`/projets/${project.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-orange-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300"
    >
      <div className="flex items-start gap-3">
        {project.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.logoUrl}
            alt=""
            className="h-12 w-12 shrink-0 rounded-xl border border-gray-100 bg-white object-contain"
          />
        ) : (
          <span
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${project.color}`}
          >
            {project.initials}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-bold text-gray-900 group-hover:text-orange-600">{project.name}</h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-gray-500">
            <span>{project.category}</span>
            {project.country && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {flagOf(project.country)} {project.country}
                </span>
              </>
            )}
            {project.badge && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700">{project.badge}</span>
              </>
            )}
          </p>
        </div>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-gray-600">{project.description}</p>

      {project.tags.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.tags.map((t) => (
            <li key={t} className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600">
              {t}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1" title="Votes">
          <ArrowUp className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-700">{project.votes}</span>
          <span className="sr-only">votes</span>
        </span>
        <span className="inline-flex items-center gap-1" title="Commentaires">
          <MessageCircle className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-700">{project.comments}</span>
          <span className="sr-only">commentaires</span>
        </span>
        <span className="ml-auto">{launchLabel(project.launchedAt)}</span>
      </div>
    </Link>
  );
}
