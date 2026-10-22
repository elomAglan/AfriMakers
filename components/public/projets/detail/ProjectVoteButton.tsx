"use client";

// components/public/projets/detail/ProjectVoteButton.tsx
import { useState } from "react";
import { ArrowUp } from "lucide-react";
import type { Project } from "@/types/project";

export default function ProjectVoteButton({ project }: { project: Project }) {
  const [voted, setVoted] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setVoted((v) => !v)}
      aria-pressed={voted}
      aria-label={`Voter pour ${project.name}`}
      className={`flex h-[72px] w-20 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border text-sm font-bold transition ${
        voted
          ? "border-orange-500 bg-orange-50 text-orange-600"
          : "border-gray-200 text-gray-900 hover:border-orange-400 hover:text-orange-600"
      }`}
    >
      <ArrowUp size={20} />
      {project.votes + (voted ? 1 : 0)}
      <span className="text-[10px] font-medium opacity-70">votes</span>
    </button>
  );
}