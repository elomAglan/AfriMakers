"use client";

import { useState } from "react";
import { FolderGit2, User, Activity } from "lucide-react";

const TABS = [
  { id: "projects", label: "Projets", icon: FolderGit2 },
  { id: "about", label: "À propos du maker", icon: User },
  { id: "activity", label: "Activité récente", icon: Activity },
] as const;

export type PublicProfileTab = (typeof TABS)[number]["id"];

type Props = {
  value: PublicProfileTab;
  onChange: (v: PublicProfileTab) => void;
  projectsCount: number;
};

export function PublicProfileTabs({ value, onChange, projectsCount }: Props) {
  return (
    <div className="flex overflow-x-auto border-b border-gray-100">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-medium transition ${
              isActive
                ? "border-orange-500 text-orange-600"
                : "border-transparent text-gray-500 hover:text-gray-900"
            }`}
          >
            <Icon className="h-4 w-4" />
            {tab.id === "projects" ? `Projets (${projectsCount})` : tab.label}
          </button>
        );
      })}
    </div>
  );
}