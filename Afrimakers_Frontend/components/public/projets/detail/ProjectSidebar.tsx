// components/public/projets/detail/ProjectSidebar.tsx
import Link from "next/link";
import { ArrowUpRight, BookOpen, Globe, MapPin, Package, PlayCircle, Tag, Users } from "lucide-react";
import { flagOf } from "@/lib/data";
import type { Project, ProjectDetail } from "@/types/project";

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ProjectSidebar({ project, others }: { project: ProjectDetail; others: Project[] }) {
  // Projets liés : même catégorie d'abord, complétés par d'autres projets
  // pour que la section ne soit jamais vide.
  const related = [
    ...others.filter((p) => p.category === project.category),
    ...others.filter((p) => p.category !== project.category).sort((a, b) => b.votes - a.votes),
  ].slice(0, 3);

  const location = [project.city, project.country].filter(Boolean).join(", ");
  const links = [
    project.links.website && { href: project.links.website, label: hostOf(project.links.website), icon: Globe },
    project.links.demo && { href: project.links.demo, label: "Démo", icon: PlayCircle },
    project.links.docs && { href: project.links.docs, label: "Documentation", icon: BookOpen },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Globe }[];

  return (
    <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
      {/* Infos projet */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-bold text-gray-900">Informations</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <Tag className="h-4 w-4 shrink-0" />
            <dt className="sr-only">Catégorie</dt>
            <dd className="font-medium text-gray-900">{project.category}</dd>
          </div>
          {location && (
            <div className="flex items-center gap-2 text-gray-500">
              <MapPin className="h-4 w-4 shrink-0" />
              <dt className="sr-only">Localisation</dt>
              <dd className="font-medium text-gray-900">
                {flagOf(project.country)} {location}
              </dd>
            </div>
          )}
          {project.license && (
            <div className="flex items-center gap-2 text-gray-500">
              <Package className="h-4 w-4 shrink-0" />
              <dt className="sr-only">Modèle de distribution</dt>
              <dd className="font-medium text-gray-900">
                {project.license === "Closed Source" ? "Code fermé" : project.license}
              </dd>
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-500">
            <Users className="h-4 w-4 shrink-0" />
            <dt className="sr-only">Équipe</dt>
            <dd className="font-medium text-gray-900">
              {project.team.length} membre{project.team.length > 1 ? "s" : ""}
            </dd>
          </div>
        </dl>

        {project.tags.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-gray-100 pt-4" aria-label="Tags">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        {links.length > 0 && (
          <ul className="mt-4 space-y-2 border-t border-gray-100 pt-4">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-orange-600"
                >
                  <Icon className="h-4 w-4 shrink-0 text-gray-400 group-hover:text-orange-500" />
                  <span className="truncate">{label}</span>
                  <ArrowUpRight className="ml-auto h-3.5 w-3.5 shrink-0 opacity-0 transition group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Projets liés */}
      {related.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <h3 className="text-sm font-bold text-gray-900">Vous aimerez aussi</h3>
          <ul className="mt-3 space-y-1">
            {related.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/projets/${p.slug}`}
                  className="group flex items-center gap-3 rounded-lg p-1.5 hover:bg-gray-50"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${p.color}`}
                  >
                    {p.initials}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-gray-900 group-hover:text-orange-600">
                      {p.name}
                    </span>
                    <span className="block truncate text-xs text-gray-500">{p.description}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-gray-400">▲ {p.votes}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
