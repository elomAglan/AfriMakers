// components/public/projets/detail/ProjectTechStack.tsx
import { type ProjectDetail } from "@/lib/data";

export function ProjectTechStack({ project }: { project: ProjectDetail }) {
  // Groupe par catégorie
  const grouped = project.techStack.reduce<Record<string, typeof project.techStack>>(
    (acc, t) => {
      acc[t.category] = acc[t.category] ?? [];
      acc[t.category].push(t);
      return acc;
    },
    {}
  );

  // Une ligne par catégorie : libellé à gauche, technologies à droite.
  return (
    <dl className="divide-y divide-gray-100">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
          <dt className="text-xs font-semibold uppercase tracking-wide text-gray-500 sm:w-36 sm:shrink-0">
            {category}
          </dt>
          <dd className="flex flex-wrap gap-2">
            {items.map((t) => (
              <span
                key={t.name}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700"
              >
                {t.name}
                {t.version && <span className="text-xs text-gray-400">v{t.version}</span>}
              </span>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
