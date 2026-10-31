// app/(public)/projets/page.tsx
import { ProjectExplorer } from '@/components/public/projets/ProjectExplorer';
import { Project } from '@/types/project';

// ⚠️ Remplacer par ta vraie source de données (DB, API, CMS)
async function getProjects(): Promise<Project[]> {
  // Exemple de données mockées
  return [
    {
      slug: 'wavepay-core',
      name: 'WavePay Core',
      badge: 'Open Source',
      description:
        "Passerelle open-source unifiée de micro-paiement USSD et Mobile Money pour intégrer...",
      category: 'Fintech',
      tags: ['Python', 'USSD API'],
      creator: 'Aminata Diallo',
      initials: 'WP',
      city: 'Dakar',
      country: 'Sénégal',
      votes: 214,
      comments: 28,
      color: 'bg-orange-100 text-orange-700',
      featured: true,
    },
    // ... autres projets
  ];
}

export const metadata = {
  title: 'Explorer les projets | Écosystème Numérique Africain',
  description: "Découvrez les applications, SaaS, outils open-source et innovations numériques développés par les talents de toute l'Afrique.",
};

export default async function ProjetsPage() {
  const projects = await getProjects();

  return (
    <main className="container mx-auto px-4 py-10 max-w-7xl">
      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium text-orange-500 mb-2">
            ● Écosystème Numérique Africain
          </p>
          <h1 className="text-4xl font-bold text-gray-900 mb-3">Explorer les projets</h1>
          <p className="text-gray-500 max-w-2xl">
            Découvrez les applications, SaaS, outils open-source et innovations numériques développés par les talents et créateurs de toute l&apos;Afrique.
          </p>
        </div>
        <div className="flex gap-3">
          <div className="px-5 py-3 bg-white rounded-xl border border-gray-100">
            <p className="text-[10px] uppercase text-gray-500 font-medium">Répertoire actif</p>
            <p className="text-lg font-bold text-gray-900">148 Produits</p>
          </div>
          <div className="px-5 py-3 bg-white rounded-xl border border-gray-100">
            <p className="text-[10px] uppercase text-gray-500 font-medium">Mises à jour</p>
            <p className="text-lg font-bold text-gray-900">24 Jours</p>
          </div>
        </div>
      </div>

      {/* Exploreur (client) */}
      <ProjectExplorer projects={projects} />
    </main>
  );
}