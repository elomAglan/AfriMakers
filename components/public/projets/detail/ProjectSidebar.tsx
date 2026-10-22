// components/public/projets/detail/ProjectSidebar.tsx
import Link from "next/link";
import { Calendar, Users, Tag } from "lucide-react";
import { projects, type ProjectDetail } from "@/lib/data";

export function ProjectSidebar({ project }: { project: ProjectDetail }) {
  // Projets liés (même catégorie, hors projet courant)
  const related = projects
    .filter((p) => p.category === project.category && p.slug !== project.slug)
    .slice(0, 3);

  return (
    <aside className="space-y-6">
      {/* Infos projet */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <h3 className="text-sm font-bold text-gray-900">Informations</h3>
        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <Tag className="h-4 w-4" />
            <dt className="sr-only">Catégorie</dt>
            <dd className="font-medium text-gray-900">{project.category}</dd>
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar className="h-4 w-4" />
            <dt className="sr-only">Pays</dt>
            <dd className="font-medium text-gray-900">{project.country}</dd>
          </div>
          <div className="flex items-center gap-2 text-gray-500">
            <Users className="h-4 w-4" />
            <dt className="sr-only">Équipe</dt>
            <dd className="font-medium text-gray-900">
              {project.team.length} membre{project.team.length > 1 ? "s" : ""}
            </dd>
          </div>
        </dl>
      </div>

      {/* Projets liés */}
      {related.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5">
          <h3 className="text-sm font-bold text-gray-900">Projets similaires</h3>
          <ul className="mt-3 space-y-3">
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
                    <span className="block truncate text-xs text-gray-500">
                      {p.creator}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}