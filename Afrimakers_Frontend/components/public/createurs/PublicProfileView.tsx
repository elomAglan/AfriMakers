"use client";

// components/public/createurs/PublicProfileView.tsx — profil public d'un créateur :
// identité à gauche (en haut sur mobile), projets publiés à droite.
import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Rocket } from "lucide-react";
import type { PublicProfile, PublicProjectCard } from "@/types/public-profile";
import { PublicProfileHeader, useIsOwnProfile } from "./PublicProfileHeader";
import { PublicProjectCard as ProjectCard } from "./PublicProjectCard";

type Props = {
  profile: PublicProfile;
  projects: PublicProjectCard[];
};

type Sort = "popular" | "recent";
const SORTS: { id: Sort; label: string }[] = [
  { id: "popular", label: "Populaires" },
  { id: "recent", label: "Récents" },
];

export function PublicProfileView({ profile, projects }: Props) {
  const [sort, setSort] = useState<Sort>("popular");
  const own = useIsOwnProfile(profile.handle);
  const firstName = profile.fullName.split(/\s+/)[0] || profile.fullName;

  const sorted = useMemo(() => {
    const list = [...projects];
    if (sort === "popular") list.sort((a, b) => b.votes - a.votes || b.comments - a.comments);
    else list.sort((a, b) => (b.launchedAt ?? "").localeCompare(a.launchedAt ?? ""));
    return list;
  }, [projects, sort]);

  return (
    <>
      <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/createurs" className="hover:text-gray-900">
          Créateurs
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate font-medium text-gray-900">{profile.fullName}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <PublicProfileHeader profile={profile} own={own} />

        <section aria-labelledby="projects-title">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="projects-title" className="text-lg font-bold text-gray-900">
              Projets publiés <span className="font-medium text-gray-400">({projects.length})</span>
            </h2>
            {projects.length > 1 && (
              <div role="group" aria-label="Trier les projets" className="flex rounded-lg bg-gray-100 p-0.5 text-xs font-semibold">
                {SORTS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={sort === s.id}
                    onClick={() => setSort(s.id)}
                    className={`rounded-md px-3 py-1.5 transition ${
                      sort === s.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {sorted.length > 0 ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {sorted.map((p) => (
                <li key={p.slug}>
                  <ProjectCard project={p} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-2xl border border-dashed border-gray-200 bg-white p-10 text-center">
              <Rocket className="mx-auto h-7 w-7 text-orange-400" />
              {own ? (
                <>
                  <p className="mt-3 font-semibold text-gray-900">Vous n&apos;avez pas encore publié de projet</p>
                  <p className="mt-1 text-sm text-gray-500">Présentez votre premier projet à la communauté.</p>
                  <Link
                    href="/publier"
                    className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    Publier un projet
                  </Link>
                </>
              ) : (
                <>
                  <p className="mt-3 font-semibold text-gray-900">{firstName} n&apos;a pas encore publié de projet</p>
                  <p className="mt-1 text-sm text-gray-500">Ses projets apparaîtront ici dès leur mise en ligne.</p>
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
