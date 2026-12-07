"use client";

// components/public/projets/detail/ShareButton.tsx
// Partage natif sur mobile (feuille de partage du système), copie du lien sinon.
import { Share2 } from "lucide-react";
import { toast } from "react-hot-toast";

export function ShareButton({
  title,
  text,
  path,
  className = "",
}: {
  title: string;
  text?: string;
  /** Page à partager ; par défaut la page courante. */
  path?: string;
  className?: string;
}) {
  async function handleShare() {
    const url = path ? new URL(path, window.location.origin).href : window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        // Partage annulé par l'utilisateur : rien à faire.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Lien copié");
    } catch {
      toast.error("Impossible de copier le lien");
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-sm font-medium text-gray-700 transition hover:border-gray-300 hover:bg-gray-50 ${className}`}
    >
      <Share2 className="h-4 w-4" />
      Partager
    </button>
  );
}
