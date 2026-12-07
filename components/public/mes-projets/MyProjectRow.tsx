"use client";

import Link from "next/link";
import {
  Pencil,
  Trash2,
  ExternalLink,
  Calendar,
} from "lucide-react";
import { flagOf } from "@/lib/data";
import type { MyProject } from "@/types/project";
import { relativeTime } from "@/lib/news";

type Props = {
  project: MyProject;
  onDelete: (project: MyProject) => void;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusBadge(status: MyProject["status"]) {
  switch (status) {
    case "published":
      return { label: "Publié", className: "bg-green-50 text-green-700" };
    case "draft":
      return { label: "Non visible du public", className: "text-orange-600" };
    case "archived":
      return { label: "Archivé", className: "bg-orange-50 text-orange-600" };
  }
}

export function MyProjectRow({ project, onDelete }: Props) {
  const badge = statusBadge(project.status);
  const published = project.status === "published";

  return (
    <article className="flex flex-col gap-3 border-b border-gray-100 py-4 last:border-b-0 md:flex-row md:items-center md:gap-6">
      {/* Logo + info */}
      <div className="flex flex-1 items-center gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${project.color}`}
        >
          {project.initials}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-gray-900">{project.name}</h3>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
              {project.category}
            </span>
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
            {project.description}
          </p>
        </div>
      </div>

      {/* Date + statut */}
      <div className="flex flex-col gap-0.5 md:w-40">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          {project.launchDate ? "Date de lancement" : "Créé le"}
        </p>
        <p className="text-xs font-medium text-gray-700">
          {formatDate(project.launchDate ?? project.createdAt)}
        </p>
        <p className="text-[11px] text-gray-400">
          Modifié {relativeTime(project.updatedAt)}
        </p>
        <p
          className={`mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold ${
            published ? "text-green-700" : "text-orange-600"
          }`}
        >
          {published ? "● Publié" : "● Non visible du public"}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1.5">
        {/* La fiche publique n'existe que pour un projet publié (l'API renvoie 404 sinon). */}
        {published && (
          <Link
            href={`/projets/${project.slug}`}
            title="Voir le projet public"
            aria-label="Voir le projet public"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        )}
        <Link
          href={`/publier?edit=${project.slug}`}
          title="Modifier"
          aria-label="Modifier"
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Link>
        {/* Seuls les brouillons peuvent être supprimés (règle de l'API). */}
        {!published && (
          <button
            type="button"
            onClick={() => onDelete(project)}
            title="Supprimer le brouillon"
            aria-label="Supprimer le brouillon"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-white text-red-500 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </article>
  );
}