import { CreatorExplorer } from '@/components/public/createurs/CreatorExplorer';
import { CreatorCTA } from '@/components/public/createurs/CreatorCTA';
import { Creator } from '@/types/creator';
import { Users, Globe } from 'lucide-react';

// ⚠️ À remplacer par ta vraie source (DB, API, CMS)
async function getCreators(): Promise<Creator[]> {
  return [
    {
      id: '1',
      name: 'Aminata Diallo',
      role: 'Développeuse Backend & Systems Financiers',
      location: 'Dakar, Sénégal',
      countryFlag: '🇸🇳',
      bio: "Spécialisée dans les architectures de paiement décentralisées, micro-transactions USSD et API Mobile Money résilientes.",
      skills: ['Python', 'Django', 'USSD', 'FastAPI', 'PostgreSQL'],
      projectCount: 3,
      linkedProject: { name: 'WavePay Core', href: '/projets/wavepay-core' },
      profileHref: '/createurs/aminata-diallo',
    },
    {
      id: '2',
      name: 'Joseph Ochieng',
      role: 'Ingénieur Vision par Ordinateur & Mobile',
      location: 'Nairobi, Kenya',
      countryFlag: '🇰🇪',
      bio: "Conçoit des modèles d'IA embarqués basse consommation pour le diagnostic agricole hors-connexion.",
      skills: ['Flutter', 'TensorFlow Lite', 'Computer Vision', 'Edge AI'],
      projectCount: 2,
      linkedProject: { name: 'ShambaAI', href: '/projets/shambaai' },
      profileHref: '/createurs/joseph-ochieng',
    },
    // ... autres créateurs
  ];
}

export const metadata = {
  title: 'Découvrez les créateurs | AfriMakers',
  description:
    "Explorez les profils des développeurs, designers, fondateurs et créateurs de solutions numériques à travers l'Afrique.",
};

export default async function CreateursPage() {
  const creators = await getCreators();
  const totalCount = 840; // à récupérer depuis la DB

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* En-tête */}
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-orange-500">
            <span>●</span> Annuaire panafricain des talents
          </p>
          <h1 className="mb-3 text-3xl font-bold text-gray-900 lg:text-4xl">
            Découvrez les créateurs
          </h1>
          <p className="max-w-2xl text-sm text-gray-500">
            Explorez les profils des développeurs, designers, fondateurs et créateurs
            de solutions numériques à travers l&apos;Afrique, et découvrez leurs réalisations concrètes.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-5 py-3">
            <Users className="h-4 w-4 text-orange-500" />
            <div>
              <p className="text-lg font-bold text-gray-900">840+</p>
              <p className="text-[10px] uppercase text-gray-500">Créateurs inscrits</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-5 py-3">
            <Globe className="h-4 w-4 text-orange-500" />
            <div>
              <p className="text-lg font-bold text-gray-900">24</p>
              <p className="text-[10px] uppercase text-gray-500">Pays représentés</p>
            </div>
          </div>
        </div>
      </div>

      {/* Exploreur */}
      <CreatorExplorer creators={creators} totalCount={totalCount} />

      {/* CTA bas de page */}
      <CreatorCTA />
    </main>
  );
}