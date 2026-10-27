import Link from "next/link";
import { Plus, FolderOpen } from "lucide-react";

export function MyProjectsEmpty() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50">
        <FolderOpen className="h-7 w-7 text-primary" />
      </div>
      <h2 className="mb-2 text-lg font-bold text-gray-900">
        Aucun projet dans cette vue
      </h2>
      <p className="mb-6 max-w-sm text-sm text-gray-500">
        Essayez de modifier vos filtres ou publiez votre premier projet.
      </p>
      <Link
        href="/publier"
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
      >
        <Plus className="h-4 w-4" />
        Publier mon premier projet
      </Link>
    </div>
  );
}