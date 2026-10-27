"use client";

import { useState } from "react";
import type { PublicProfile, PublicProjectCard } from "@/types/public-profile";
import { PublicProfileHeader } from "./PublicProfileHeader";
import { PublicProfileStats } from "./PublicProfileStats";
import { PublicProfileTabs, type PublicProfileTab } from "./PublicProfileTabs";
import { PublicProjectCard as PublicProjectCardItem } from "./PublicProjectCard";
import { CoCreatorCard } from "./CoCreatorCard";
import { PublicProfileEmpty } from "./PublicProfileEmpty";

type Props = {
  profile: PublicProfile;
  projects: PublicProjectCard[];
};

export function PublicProfileView({ profile, projects }: Props) {
  const [tab, setTab] = useState<PublicProfileTab>("projects");

  return (
    <div className="space-y-6">
      <PublicProfileHeader profile={profile} />
      <PublicProfileStats stats={profile.stats} />

      <div className="rounded-2xl border border-gray-100 bg-white">
        <PublicProfileTabs
          value={tab}
          onChange={setTab}
          projectsCount={projects.length}
        />

        <div className="p-6">
          {tab === "projects" && (
            <>
              <div className="mb-3 flex items-center justify-between text-xs text-gray-500">
                <span>Trié par : <span className="font-semibold text-gray-900">Plus populaires</span></span>
                <span className="flex gap-3">
                  <button className="font-medium text-gray-900">Plus populaires</button>
                  <button className="hover:text-gray-900">Récents</button>
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((p) => (
                  <PublicProjectCardItem key={p.slug} project={p} />
                ))}
                {projects.length < 6 && <CoCreatorCard handle={profile.handle} />}
              </div>

              <div className="mt-6 flex items-center justify-between text-xs text-gray-500">
                <span>Affichage de {projects.length} sur {projects.length} projets répertoriés</span>
                <div className="flex items-center gap-2">
                  <button className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-400" disabled>
                    Précédent
                  </button>
                  <button className="h-8 w-8 rounded-lg bg-gray-900 text-white">1</button>
                  <button className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-400" disabled>
                    Suivant
                  </button>
                </div>
              </div>
            </>
          )}

          {tab === "about" && (
            <p className="text-sm text-gray-500">Section &quot;À propos&quot; à venir.</p>
          )}
          {tab === "activity" && (
            <p className="text-sm text-gray-500">Section &quot;Activité récente&quot; à venir.</p>
          )}
        </div>
      </div>

      <PublicProfileEmpty />
    </div>
  );
}