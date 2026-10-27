"use client";

// components/public/home/project-row.tsx
import Link from "next/link";
import { useState } from "react";
import { ArrowUp, ExternalLink, MessageSquare } from "lucide-react";
import { flagOf, type Project } from "@/lib/data";
import ProjectCommentsModal from "./project-comments-modal";

type Props = {
  project: Project;
  voted: boolean;
  onVote: (slug: string) => void;
};

export default function ProjectRow({ project, voted, onVote }: Props) {
  const [commentsOpen, setCommentsOpen] = useState(false);

  return (
    <>
      <article className="group flex items-center gap-4 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-sm transition hover:border-[#FF6154]/40 hover:shadow-md">
        {/* Logo + drapeau */}
        <div className="relative shrink-0">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-xl text-sm font-extrabold ${project.color}`}
          >
            {project.initials}
          </div>
          <span
            className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm shadow ring-1 ring-[#EAECF0]"
            title={project.country}
          >
            {flagOf(project.country)}
          </span>
        </div>

        {/* Contenu */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold">
              <Link
                href={`/projets/${project.slug}`}
                className="inline-flex items-center gap-1 hover:text-[#FF6154]"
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
                par <span className="font-medium">{project.creator}</span> •{" "}
                {project.city}, {project.country}
              </span>
            </div>

            {/* ✅ Bouton commentaires */}
            <button
              type="button"
              onClick={() => setCommentsOpen(true)}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-[#475467] transition hover:bg-[#F2F4F7] hover:text-[#FF6154]"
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
          onClick={() => onVote(project.slug)}
          aria-pressed={voted}
          aria-label={`Voter pour ${project.name}`}
          className={`flex h-[60px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl border text-sm font-bold transition ${
            voted
              ? "border-[#FF6154] bg-[#FFF1EF] text-[#FF6154]"
              : "border-[#EAECF0] text-[#0C111D] hover:border-[#FF6154] hover:text-[#FF6154]"
          }`}
        >
          <ArrowUp size={16} />
          {project.votes + (voted ? 1 : 0)}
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