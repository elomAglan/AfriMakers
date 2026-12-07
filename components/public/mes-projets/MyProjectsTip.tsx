import Link from "next/link";
import { ArrowRight, Lightbulb } from "lucide-react";

export function MyProjectsTip() {
  return (
    <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-orange-100 bg-orange-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100">
          <Lightbulb className="h-5 w-5 text-orange-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">
            Conseil pour maximiser l&apos;impact de vos lancements
          </p>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            Les projets disposant d&apos;une courte vidéo de démo (&lt; 60s) ou
            d&apos;un dépôt GitHub public actif reçoivent en moyenne{" "}
            <span className="font-semibold text-orange-600">
              40% de soutiens supplémentaires
            </span>{" "}
            et 2,5× plus de visites vers leur site web officiel.
          </p>
        </div>
      </div>
      <Link
        href="/guide-lancement"
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-orange-200 bg-white px-3 py-2 text-xs font-semibold text-orange-600 hover:bg-orange-50"
      >
        Consulter le guide créateur
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}