"use client";

// components/public/home/project-row.tsx
import Link from "next/link";
import { useState } from "react";
import { ArrowUp, ExternalLink, MessageSquare } from "lucide-react";
import { flagOf } from "@/lib/data";
import type { Project } from "@/types/project";
import ProjectCommentsModal from "./project-comments-modal";
import { VoteBurst, useVoteBurst } from "@/components/public/vote-burst";

type Props = {
  project: Project;
  voted: boolean;
  /** Total à afficher (inclut déjà le vote de l'utilisateur). */
  votes: number;
  onVote: () => void;
};

export default function ProjectRow({ project, voted, votes, onVote }: Props) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const { burst, fire } = useVoteBurst();

  return (
    <>
      {/* Toute la carte mène au détail : le lien du nom s'étend sur la carte
          (pseudo-élément), les boutons commentaires/vote restent au-dessus. */}
      <article className="group relative flex cursor-pointer items-center gap-4 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm transition hover:border-[#FF6154]/40 hover:shadow-md">
        {/* Logo + drapeau */}
        <div className="relative shrink-0">
          {project.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.logoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" />
          ) : (
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-xl text-sm font-extrabold ${project.color}`}
            >
              {project.initials}
            </div>
          )}
          {project.country && (
            <span
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm shadow ring-1 ring-[#EAECF0]"
              title={project.country}
            >
              {flagOf(project.country)}
            </span>
          )}
        </div>

        {/* Contenu */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold">
              <Link
                href={`/projets/${project.slug}`}
                className="inline-flex items-center gap-1 outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] group-hover:text-[#FF6154] focus-visible:after:ring-2 focus-visible:after:ring-[#FF6154]/50"
              >
                {project.name}
                <ExternalLink
                  size={14}
                  className="opacity-0 transition group-hover:opacity-100"
                />
              </Link>
            </h3>
            {project.badge && (
              <span className="rounded-md bg-[#ECFDF3] px-2 py-0.5 text-[11px] font-semibold text-[#027A48]">
                {project.badge}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm leading-6 text-[#475467]">
            {project.description}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#F2F4F7] px-2 py-1 text-[11px] font-semibold text-[#344054]"
                >
                  {tag}
                </span>
              ))}
              <span className="ml-1 text-xs text-[#475467]">
                par <span className="font-medium">{project.creator}</span>
                {(project.city || project.country) && <> • {[project.city, project.country].filter(Boolean).join(", ")}</>}
              </span>
            </div>

            {/* ✅ Bouton commentaires */}
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="relative z-10 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-[#475467] transition hover:bg-[#F2F4F7] hover:text-[#FF6154]"
              aria-label={`Voir les ${project.comments} commentaires de ${project.name}`}
            >
              <MessageSquare size={14} />
              {project.comments}
            </button>
          </div>
        </div>

        {/* Vote */}
        <button
          type="button"
          onClick={() => {
            if (!voted) fire();
            onVote();
          }}
          disabled={!project.launchId}
          aria-pressed={voted}
          aria-label={`Voter pour ${project.name}`}
          className={`relative z-10 flex h-[60px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl border text-sm font-bold transition ${
            voted
              ? "border-[#FF6154] bg-[#FFF1EF] text-[#FF6154]"
              : "border-[#EAECF0] text-[#0C111D] hover:border-[#FF6154] hover:text-[#FF6154]"
          }`}
        >
          <ArrowUp size={16} />
          <span className="tabular-nums">{votes}</span>
          <VoteBurst burst={burst} />
        </button>
      </article>

      {/* ✅ Modal */}
      <ProjectCommentsModal
        project={project}
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />
    </>
  );
}