"use client";

// components/public/projets/detail/ProjectSections.tsx
// Toutes les sections sont visibles les unes sous les autres (le contenu est
// court : des onglets obligeaient à cliquer pour le découvrir). Une barre
// collante permet de sauter à une section et suit la lecture.
import { useEffect, useState } from "react";
import { type ProjectDetail } from "@/lib/data";
import { Markdown } from "@/components/ui/markdown";
import { ProjectOverview } from "./ProjectOverview";
import { ProjectTechStack } from "./ProjectTechStack";
import { ProjectTeam } from "./ProjectTeam";
import { ProjectComments } from "./ProjectComments";

type Section = { id: string; label: string; count?: number; content: React.ReactNode };

export function ProjectSections({ project }: { project: ProjectDetail }) {
  const hasOverviewExtras = project.features.length > 0 || project.milestones.length > 0;

  const sections: Section[] = [
    {
      id: "apercu",
      label: "Aperçu",
      content: (
        <div className="space-y-6">
          {/* Évite de répéter la phrase déjà affichée dans l'en-tête. */}
          {project.longDescription && project.longDescription !== project.description && (
            <Markdown className="text-sm leading-7 text-gray-600">{project.longDescription}</Markdown>
          )}
          {project.stats.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {project.stats.map((s) => (
                <div key={s.label} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <p className="text-xl font-extrabold text-gray-900">{s.value}</p>
                  <p className="mt-0.5 text-xs text-gray-500">{s.label}</p>
                </div>
              ))}
            </div>
          )}
          {hasOverviewExtras && <ProjectOverview project={project} />}
        </div>
      ),
    },
    ...(project.techStack.length > 0
      ? [{ id: "technologies", label: "Technologies", content: <ProjectTechStack project={project} /> }]
      : []),
    ...(project.team.length > 0
      ? [{ id: "equipe", label: "Équipe", count: project.team.length, content: <ProjectTeam project={project} /> }]
      : []),
    {
      id: "commentaires",
      label: "Commentaires",
      count: project.comments,
      content: <ProjectComments project={project} />,
    },
  ];

  const [active, setActive] = useState(sections[0].id);
  const ids = sections.map((s) => s.id).join(",");

  // Met en avant la section en cours de lecture.
  useEffect(() => {
    const targets = ids
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      // Zone de détection : bande haute de l'écran, sous les barres collantes.
      { rootMargin: "-140px 0px -55% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [ids]);

  return (
    <div className="space-y-6">
      <nav
        aria-label="Sections du projet"
        className="sticky top-20 z-10 -mx-1 flex gap-1 overflow-x-auto rounded-2xl border border-gray-100 bg-white/95 p-1.5 backdrop-blur"
      >
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={active === s.id ? "true" : undefined}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition ${
              active === s.id ? "bg-orange-50 text-orange-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            }`}
          >
            {s.label}
            {s.count != null && (
              <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600">
                {s.count}
              </span>
            )}
          </a>
        ))}
      </nav>

      {sections.map((s) => (
        <section
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-title`}
          className="scroll-mt-40 rounded-2xl border border-gray-100 bg-white p-6"
        >
          <h2 id={`${s.id}-title`} className="mb-4 text-lg font-bold text-gray-900">
            {s.label}
          </h2>
          {s.content}
        </section>
      ))}
    </div>
  );
}
