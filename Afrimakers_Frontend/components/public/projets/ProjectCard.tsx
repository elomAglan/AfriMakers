"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, MessageCircle } from "lucide-react";
import { Project, flagOf } from "@/lib/data";
import ProjectCommentsModal from "@/components/public/home/project-comments-modal";
import { VoteBurst, useVoteBurst } from "@/components/public/vote-burst";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [voted, setVoted] = useState(false);
  const { burst, fire } = useVoteBurst();
  return (
    <>
    <article className="group flex flex-col rounded-2xl border border-gray-100 bg-white p-5 transition-shadow hover:shadow-md">
      {/* Header : icône + catégorie + localisation */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl text-sm font-bold ${project.color}`}
        >
          {project.initials}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5 text-[10px]">
          <span className="rounded-full bg-orange-50 px-2 py-1 font-medium text-orange-600">
            {project.category}
          </span>
          {project.country && (
            <span className="flex items-center gap-1 text-gray-500">
              <span>{flagOf(project.country)}</span>
              {[project.city, project.country].filter(Boolean).join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Titre + badge */}
      <div className="mb-2 flex items-center gap-2">
        <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
        {project.badge && (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
            {project.badge}
          </span>
        )}
      </div>

      {/* Description */}
      <p className="mb-4 line-clamp-3 text-sm text-gray-500">
        {project.description}
      </p>

      {/* Tags */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {project.tags.map((tag) => (
          <span
            key={tag}
            className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer : auteur + stats + lien */}
      <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-3">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-[10px] font-bold text-gray-600">
            {project.initials}
          </span>
          <span className="text-xs text-gray-500">
            Par <span className="font-medium text-gray-700">{project.creator}</span>
          </span>
        </div>

        <div className="flex items-center gap-3 text-[10px] text-gray-500">
          <button
            type="button"
            onClick={() => {
              if (!voted) fire();
              setVoted(!voted);
            }}
            aria-pressed={voted}
            className={`relative flex items-center gap-1 ${voted ? "text-orange-500" : ""}`}
          >
            <ArrowUp className="h-3 w-3" />
            {project.votes + (voted ? 1 : 0)}
            <VoteBurst burst={burst} color="#f97316" />
          </button>
          <button
            type="button"
            onClick={() => setCommentsOpen(true)}
            className="flex items-center gap-1 hover:text-orange-500"
          >
            <MessageCircle className="h-3 w-3" />
            {project.comments}
          </button>
          <Link
            href={`/projets/${project.slug}`}
            className="flex items-center gap-1 text-xs font-medium text-orange-500 hover:text-orange-600"
          >
            Voir
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
    <ProjectCommentsModal
      project={project}
      isOpen={commentsOpen}
      onClose={() => setCommentsOpen(false)}
    />
    </>
  );
}