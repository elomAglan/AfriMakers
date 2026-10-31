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

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <h3 className="text-sm font-bold uppercase tracking-wide text-gray-500">
            {category}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {items.map((t) => (
              <span
                key={t.name}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-700"
              >
                {t.name}
                {t.version && (
                  <span className="text-xs text-gray-400">v{t.version}</span>
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}