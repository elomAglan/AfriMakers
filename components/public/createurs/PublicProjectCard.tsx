import Link from "next/link";
import { ArrowRight, ArrowUp, ExternalLink } from "lucide-react";
import type { PublicProjectCard as PublicProjectCardType } from "@/types/public-profile";

type Props = { project: PublicProjectCardType };

export function PublicProjectCard({ project }: Props) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:shadow-md">
      {/* Cover */}
      <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
        {project.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverImageUrl}
            alt={project.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-orange-50 text-orange-300">
            <ExternalLink className="h-8 w-8" />
          </div>
        )}
        {/* Badges top */}
        <div className="absolute inset-x-2 top-2 flex items-center justify-between gap-1 text-[10px]">
          <span className="rounded bg-white/90 px-2 py-0.5 font-semibold text-gray-700 backdrop-blur">
            {project.category} &amp; {project.subtitle ?? "Projet"}
          </span>
          <span className="rounded bg-white/90 px-2 py-0.5 font-medium text-gray-700 backdrop-blur">
            {project.coverCaption ?? project.country}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-base font-bold text-gray-900">{project.name}</h3>
          {project.status === "live" && (
            <span className="rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
              ● Live
            </span>
          )}
        </div>
        <p className="mb-3 line-clamp-2 text-xs text-gray-600">{project.description}</p>

        {/* Tags */}
        <div className="mb-3 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 4).map((t) => (
            <span
              key={t}
              className="rounded bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600"
            >
              {t}
            </span>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="inline-flex items-center gap-1 text-xs text-gray-500">
            <ArrowUp className="h-3.5 w-3.5" />
            {project.votes}
          </span>
          <Link
            href={`/projets/${project.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
          >
            Découvrir le projet
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}