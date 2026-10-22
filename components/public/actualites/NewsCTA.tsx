import Link from 'next/link';
import { Megaphone, Plus, FileText } from 'lucide-react';

export function NewsCTA() {
  return (
    <section className="mt-12 overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50 p-8 lg:p-10">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-orange-500">
            <Megaphone className="h-3.5 w-3.5" />
            Contribuer au rayonnement de la tech africaine
          </p>
          <h2 className="mb-3 text-2xl font-bold leading-tight text-gray-900 lg:text-3xl">
            Vous avez repéré une innovation ou un lancement de startup ?
          </h2>
          <p className="text-sm leading-relaxed text-gray-600">
            Partagez l&apos;actualité avec la communauté AfriMakers. Chaque proposition est relue
            et validée par notre équipe éditoriale avant sa mise en ligne. Les informations
            vérifiées et utiles, sans contenu promotionnel.
          </p>
          <Link
            href="/charte-editoriale"
            className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-orange-600 hover:text-orange-700"
          >
            <FileText className="h-3 w-3" />
            Consulter la charte éditoriale et le suivi de nos propositions →
          </Link>
        </div>

        <div className="flex flex-col items-end gap-2">
          <Link
            href="/proposer-actualite"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            Proposer une actualité
          </Link>
          <p className="text-[10px] text-gray-500">
            Délai de modération moyen : &lt; 2h
          </p>
        </div>
      </div>
    </section>
  );
}