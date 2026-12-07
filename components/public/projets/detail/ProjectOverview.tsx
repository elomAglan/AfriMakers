// components/public/projets/detail/ProjectOverview.tsx
import { CheckCircle2 } from "lucide-react";
import { type ProjectDetail } from "@/lib/data";

export function ProjectOverview({ project }: { project: ProjectDetail }) {
  return (
    <div className="space-y-6">
      {project.features.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-gray-900">Fonctionnalités clés</h3>
          <ul className="mt-3 space-y-3">
            {project.features.map((f) => (
              <li key={f.title} className="flex gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                  <p className="mt-0.5 text-sm text-gray-500">{f.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {project.milestones.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-gray-900">Jalons</h3>
          <ol className="mt-3 space-y-3 border-l-2 border-gray-100 pl-4">
            {project.milestones.map((m) => (
              <li key={m.title} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-orange-500" />
                <p className="text-xs font-medium text-orange-600">{m.date}</p>
                <p className="text-sm font-semibold text-gray-900">{m.title}</p>
                <p className="text-sm text-gray-500">{m.description}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}