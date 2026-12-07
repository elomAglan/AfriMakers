// components/public/projets/detail/ProjectHeader.tsx
import { ExternalLink, BookOpen, ArrowUpRight } from "lucide-react";
import { flagOf } from "@/lib/data";
import type { Project, ProjectDetailData } from "@/types/project";
import ProjectVoteButton from "./ProjectVoteButton";
import { ShareButton } from "./ShareButton";

/* -------------------------------------------------------------------------- */
/*  Icône GitHub locale                                                       */
/* -------------------------------------------------------------------------- */
function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Composant principal                                                       */
/* -------------------------------------------------------------------------- */
type Props = { project: Project; detail: ProjectDetailData };

export function ProjectHeader({ project, detail }: Props) {
  return (
    <header className="flex flex-col gap-6 border-b border-gray-100 pb-8">
      {/* Ligne 1 : identité + vote */}
      <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div
            className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${project.color}`}
          >
            {project.initials}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="break-words text-2xl font-extrabold tracking-tight text-gray-900 lg:text-3xl">
                {project.name}
              </h1>
              {project.badge && (
                <span className="rounded-md bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                  {project.badge}
                </span>
              )}
            </div>

            {project.description && (
              <p className="mt-1 text-base text-gray-600">{project.description}</p>
            )}

            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-gray-500">
              {project.country && (
                <>
                  <span className="flex items-center gap-1">
                    {flagOf(project.country)} {[project.city, project.country].filter(Boolean).join(", ")}
                  </span>
                  <span>•</span>
                </>
              )}
              <span>
                par{" "}
                <span className="font-medium text-gray-700">{project.creator}</span>
              </span>
              <span>•</span>
              <span>{project.category}</span>
            </p>
          </div>
        </div>

        <div className="hidden md:block">
          <ProjectVoteButton project={project} launchId={detail.launchId} />
        </div>
      </div>

      {/* Ligne 2 : actions regroupées (CTA, liens, partage). Sur mobile, le vote
          rejoint cette ligne pour rester à portée de pouce. */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="md:hidden">
          <ProjectVoteButton project={project} launchId={detail.launchId} />
        </div>
        {/* CTA principal — Visiter le site (mis en avant) */}
        {detail.links.website ? (
          <a
            href={detail.links.website}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-primary/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:flex-none"
          >
            {/* Effet de brillance au survol */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
            />
            <span className="relative flex items-center gap-2">
              Visiter le site
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </a>
        ) : (
          <span className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-100 px-6 py-3.5 text-sm font-semibold text-gray-400 sm:flex-none">
            <ExternalLink className="h-4 w-4" />
            Pas de site disponible
          </span>
        )}

        {/* Liens secondaires (GitHub / Docs) + partage */}
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {detail.links.github && (
            <a
              href={detail.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
            >
              <GithubIcon className="h-4 w-4" /> GitHub
            </a>
          )}
          {detail.links.docs && (
            <a
              href={detail.links.docs}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50"
            >
              <BookOpen className="h-4 w-4" /> Documentation
            </a>
          )}
          <ShareButton title={project.name} text={project.description} />
        </div>
      </div>
    </header>
  );
}