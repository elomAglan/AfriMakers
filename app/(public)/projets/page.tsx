// app/(public)/projets/page.tsx
import { Suspense } from 'react';
import { ProjectExplorer } from '@/components/public/projets/ProjectExplorer';
import { cardToProject } from '@/lib/projects';
import type { ApiProductCard } from '@/lib/api';
import type { Project } from '@/types/project';
import { SERVER_API_BASE } from "@/lib/server-api";

// L'explorateur filtre côté client : on charge tout le catalogue publié
// (plafonné à 500 par l'API, largement suffisant à cette taille).
async function getProjects(): Promise<Project[] | null> {
  const base = SERVER_API_BASE;
  try {
    const res = await fetch(`${base}/v1/products?limit=500`, { cache: 'no-store' });
    if (!res.ok) return null;
    const body = (await res.json()) as { items: ApiProductCard[] };
    return body.items.map(cardToProject);
  } catch {
    return null;
  }
}

export const metadata = {
  title: 'Explorer les projets | Écosystème Numérique Africain',
  description: "Découvrez les applications, SaaS, outils open-source et innovations numériques développés par les talents de toute l'Afrique.",
};

export default function ProjetsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* Sous cacheComponents, le fetch non mis en cache reste dans un <Suspense>. */}
      <Suspense fallback={<ExplorerSkeleton />}>
        <ProjetsContent />
      </Suspense>
    </main>
  );
}

async function ProjetsContent() {
  const projects = await getProjects();

  return (
    <>
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
        <Intro />
        {projects && (
          <div className="flex gap-3">
            <Stat label="Projets" value={projects.length} />
            <Stat label="Pays" value={new Set(projects.map((p) => p.country).filter(Boolean)).size} />
          </div>
        )}
      </div>

      {projects === null ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-700">
          Impossible de charger les projets pour le moment. Réessayez dans un instant.
        </div>
      ) : (
        <ProjectExplorer projects={projects} />
      )}
    </>
  );
}

function Intro() {
  return (
    <div>
      <h1 className="text-4xl font-bold text-gray-900 mb-3">Explorer les projets</h1>
      <p className="text-gray-500 max-w-2xl">
        Découvrez les applications, SaaS, outils open-source et innovations numériques développés par les talents et créateurs de toute l&apos;Afrique.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-5 py-3 bg-white rounded-xl border border-gray-100">
      <p className="text-[10px] uppercase text-gray-500 font-medium">{label}</p>
      <p className="text-lg font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ExplorerSkeleton() {
  return (
    <div aria-busy="true">
      <div className="mb-8">
        <Intro />
      </div>
      <div className="mb-6 h-14 animate-pulse rounded-xl bg-gray-100" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-56 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}
