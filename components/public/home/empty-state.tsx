'use client';

import { Search } from "lucide-react";

type Props = {
  onReset?: () => void;
};

export default function EmptyState({ onReset }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-[#D0D5DD] bg-white p-12 text-center">
      <Search className="mx-auto text-[#475467]" size={28} />
      <p className="mt-3 font-bold">Aucun projet trouvé</p>
      <p className="mt-2 text-sm text-[#475467]">
        Essaie un autre mot-clé, un autre pays ou une autre catégorie.
      </p>
      {onReset && (
        <button
          onClick={onReset}
          className="mt-4 text-sm font-semibold text-[#FF6154]"
        >
          Réinitialiser les filtres
        </button>
      )}
    </div>
  );
}