import Link from 'next/link';
import { Lightbulb } from 'lucide-react';

interface EmptyStateProps {
  onReset: () => void;
}

export function EmptyState({ onReset }: EmptyStateProps) {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-6 bg-orange-50 rounded-2xl border border-orange-100">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
          <Lightbulb className="w-5 h-5 text-orange-500" />
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 mb-1">
            Vous ne trouvez pas ce que vous cherchez ?
          </h4>
          <p className="text-sm text-gray-600">
            Réinitialisez vos filtres pour explorer l&apos;ensemble de la base ou référencez votre propre projet pour offrir de la visibilité à votre travail.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          type="button"
          onClick={onReset}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Réinitialiser tous les filtres
        </button>
        <Link href="/publier" className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover">
          Publier mon projet
        </Link>
      </div>
    </div>
  );
}