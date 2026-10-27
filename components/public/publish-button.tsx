"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/**
 * Style unique du bouton « Publier un projet ».
 * Fond blanc, texte noir, mêmes dimensions sur toute la plateforme.
 * Mène vers la page de publication d'un projet.
 */
export const publishButtonClass =
  "inline-flex h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-white px-5 text-sm font-semibold text-foreground transition select-none hover:bg-surface-muted";

type PublishButtonProps = {
  className?: string;
};

export default function PublishButton({ className = "" }: PublishButtonProps) {
  return (
    <Link
      href="/publier"
      className={`${publishButtonClass} ${className}`}
    >
      Publier un projet
      <ArrowUpRight size={16} className="shrink-0 text-primary" />
    </Link>
  );
}
