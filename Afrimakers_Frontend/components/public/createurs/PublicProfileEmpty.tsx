import { Info } from "lucide-react";

export function PublicProfileEmpty() {
  return (
    <div className="mt-8 rounded-2xl border border-gray-100 bg-white p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
          <Info className="h-4 w-4 text-gray-500" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">
            Aperçu didactique : État vide (Nouveau Créateur sans projet)
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Ceci permet de voir à quoi ressemble cette page pour un nouvel inscrit n&apos;ayant encore rien publié.
          </p>
        </div>
      </div>
    </div>
  );
}