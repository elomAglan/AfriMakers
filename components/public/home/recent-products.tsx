// components/public/home/recent-products.tsx
import ProjectRow from "./project-row";
import type { Project } from "@/types/project";
import type { LaunchVotes } from "@/lib/use-launch-votes";

type Props = {
  projects: Project[];
  votes: LaunchVotes;
};

export default function RecentProducts({ projects, votes }: Props) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-extrabold tracking-tight">
          Récemment publiés
        </h2>
        <span className="rounded-md bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-semibold text-[#027A48]">
          Direct, sans modération préalable
        </span>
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
