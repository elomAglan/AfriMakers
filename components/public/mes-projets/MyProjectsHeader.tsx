"use client";

import Link from "next/link";
import { Plus, ArrowUp, Eye } from "lucide-react";
import type { MyProject } from "@/types/project";

type Props = { projects: MyProject[] };

export function MyProjectsHeader({ projects }: Props) {
  const totalVotes = projects.reduce((sum, p) => sum + p.votes, 0);
  const totalViews = projects.reduce((sum, p) => sum + p.views, 0);
  const publishedCount = projects.filter((p) => p.status === "published").length;
  const draftCount = projects.filter((p) => p.status === "draft").length;

  return (
    <div className="mb-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Mes projets{" "}
            <span className="text-base font-medium text-gray-400">
              ({projects.length} au total)
            </span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez, suivez les performances et mettez à jour tous vos lancements
            enregistrés sur AfriMakers.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 font-semibold text-orange-600">
              <ArrowUp className="h-3 w-3" /> {totalVotes} votes cumulés
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 font-semibold text-green-600">
              <Eye className="h-3 w-3" /> {totalViews} vues
            </span>
          </div>
          <Link
            href="/publier"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Ajouter un projet
          </Link>
        </div>
      </div>
      <p className="mt-1 text-xs text-gray-400">
        {publishedCount} publiés · {draftCount} brouillons
      </p>
    </div>
  );
}