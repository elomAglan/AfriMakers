"use client";

// components/public/projets/detail/ProjectTabs.tsx
import { useState } from "react";
import { Layers, Wrench, Users, MessageSquare } from "lucide-react";
import { type ProjectDetail } from "@/lib/data";
import { ProjectOverview } from "./ProjectOverview";
import { ProjectTechStack } from "./ProjectTechStack";
import { ProjectTeam } from "./ProjectTeam";
import { ProjectComments } from "./ProjectComments";

const TABS = [
  { id: "overview", label: "Aperçu", icon: Layers },
  { id: "tech", label: "Technologies", icon: Wrench },
  { id: "team", label: "Équipe", icon: Users },
  { id: "comments", label: "Commentaires", icon: MessageSquare },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function ProjectTabs({ project }: { project: ProjectDetail }) {
  const [active, setActive] = useState<TabId>("overview");

  return (
    <section className="rounded-2xl border border-gray-100 bg-white">
      {/* Tabs */}
      <div role="tablist" aria-label="Sections du projet" className="flex overflow-x-auto border-b border-gray-100">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition ${
                isActive
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.id === "comments" && (
                <span className="ml-1 rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-600">
                  {project.comments}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel */}
      <div
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
        className="p-6"
      >
        {active === "overview" && <ProjectOverview project={project} />}
        {active === "tech" && <ProjectTechStack project={project} />}
        {active === "team" && <ProjectTeam project={project} />}
        {active === "comments" && <ProjectComments project={project} />}
      </div>
    </section>
  );
}