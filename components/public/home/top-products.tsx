// components/public/home/top-products.tsx
import { Flame } from "lucide-react";
import ProjectRow from "./project-row";
import type { Project } from "@/types/project";
import type { LaunchVotes } from "@/lib/use-launch-votes";

type Props = {
  projects: Project[];
  votes: LaunchVotes;
};

export default function TopProducts({ projects, votes }: Props) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <Flame className="text-[#FF6154]" size={20} />
            Projets vedettes du moment
          </h2>
          <span className="rounded-md bg-[#F2F4F7] px-2 py-1 text-[11px] font-semibold text-[#475467]">
            mois
          </span>
        </div>
        <span className="text-xs text-[#475467]">Classé par popularité</span>
      </div>

      <div className="space-y-3">
        {projects.map((project) => (
          <ProjectRow
            key={project.slug}
            project={project}
            voted={votes.isVoted(project)}
            votes={votes.votesOf(project)}
            onVote={() => votes.toggle(project)}
          />
        ))}
      </div>
    </section>
  );
}
