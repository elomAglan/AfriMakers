"use client";

import { ArrowUpRight } from "lucide-react";

/**
 * Style unique du bouton « Publier un projet ».
 * Fond blanc, texte noir, mêmes dimensions sur toute la plateforme.
 * La fonctionnalité arrive bientôt : le bouton est donc inactif.
 */
export const publishButtonClass =
  "inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition select-none";

type PublishButtonProps = {
  className?: string;
};

export default function PublishButton({ className = "" }: PublishButtonProps) {
  return (
    <button
      type="button"
      disabled
      aria-disabled="true"
      title="La publication de projets arrive bientôt."
      className={`${publishButtonClass} cursor-not-allowed opacity-90 ${className}`}
    >
      Publier un projet
      <ArrowUpRight size={16} className="shrink-0 text-primary" />
      <span className="shrink-0 rounded-full bg-[#FFF1EF] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
        <span className="hidden sm:inline">Prochainement</span>
        <span className="sm:hidden">Bientôt</span>
      </span>
    </button>
  );
}
