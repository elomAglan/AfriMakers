// components/public/projets/detail/ProjectTeam.tsx
import { type ProjectDetail } from "@/lib/data";

export function ProjectTeam({ project }: { project: ProjectDetail }) {
  return (
    <div>
      <h3 className="text-base font-bold text-gray-900">Équipe</h3>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2">
        {project.team.map((member) => (
          <li
            key={member.name}
            className="flex items-center gap-3 rounded-xl border border-gray-100 bg-gray-50 p-3"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${member.color}`}
            >
              {member.initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">
                {member.name}
              </p>
              <p className="truncate text-xs text-gray-500">{member.role}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}