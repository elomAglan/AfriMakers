// components/public/projets/detail/ProjectHero.tsx
import { type ProjectDetail } from "@/lib/data";

export function ProjectHero({ project }: { project: ProjectDetail }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6">
      <h2 className="text-lg font-bold text-gray-900">À propos</h2>
      <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
        {project.longDescription}
      </p>

      {project.stats.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {project.stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
              <p className="text-xl font-extrabold text-gray-900">{s.value}</p>
              <p className="mt-0.5 text-xs text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}