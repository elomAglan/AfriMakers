import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import { connection } from 'next/server';
import { NewsFeed } from '@/components/public/actualites/NewsFeed';
import { NewsCTA } from '@/components/public/actualites/NewsCTA';
import { NewsArticle } from '@/types/news';

// ⚠️ À remplacer par ta vraie source
async function getNews(): Promise<NewsArticle[]> {
  // Les dates sont relatives à l'instant courant : on attend une requête réelle
  // pour éviter un rendu instable lors du prerender.
  await connection();

  return [
    {
      id: '1',
      slug: 'm-kopa-shamba-ai-15m',
      title: "M-KOPA et ShambaAI scellent un partenariat stratégique de 15M$ pour équiper 50 000 agriculteurs de capteurs IoT et d'analyses prédictives",
      excerpt:
        "L'accord associe le modèle de micro-crédit intelligent et les modèles d'intelligence artificielle embarquée développés à Nairobi, ouvrant la voie à une résilience climatique accrue pour les petits exploitants est-africains sans connexion internet permanente.",
      coverImageUrl:
        'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=1200',
      coverImageCaption: 'Système connecté M-KOPA x ShambaAI',
      category: 'Financement',
      location: 'Kenya',
      countryFlag: '🇰🇪',
      publishedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
      readingTimeMinutes: 3,
      author: { name: 'Aminata Diallo' },
      source: { name: 'Disrupt Africa', url: 'https://disrupt-africa.com' },
      isFeatured: true,
      likesCount: 148,
    },
    {
      id: '2',
      slug: 'bantulingo-synthese-vocale',
      title: 'Bantulingo déploie la synthèse vocale pour 12 dialectes ouest-africains',
      excerpt:
        "La startup désormais étend sa disponibilité générale de son API reconnaissance et synthèse vocale pour lever la barrière et le fond, et vise les services...",
      category: 'Intelligence artificielle',
      location: 'Sénégal',
      countryFlag: '🇸🇳',
      publishedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
      readingTimeMinutes: 2,
      author: { name: 'Kofi Mensah' },
      source: { name: 'TechCabal', url: 'https://techcabal.com' },
      variant: 'gradient',
      badgeText: 'Bantulingo AI v2',
    },
    {
      id: '3',
      slug: 'wavepay-core-interoperabilite',
      title: 'WavePay Core valide l\'interopérabilité transfrontalière entre le Naira et le Franc CFA',
      excerpt:
        "Un nouveau protocole de règlement instantané permet désormais des transferts de pair-à-pair sans frais intermédiaires extérieurs entre Lagos et Abidjan.",
      category: 'Fintech',
      location: 'Nigeria',
      countryFlag: '🇳🇬',
      publishedAt: new Date(Date.now() - 5 * 3600_000).toISOString(),
      readingTimeMinutes: 4,
      author: { name: 'Tunde Adebayo' },
      source: { name: 'African Business', url: 'https://africanbusinessmagazine.com' },
      variant: 'alert',
      badgeText: 'NON = XOP Instant Settlement',
    },
    {
      id: '4',
      slug: 'agritrace-ledger-3',
      title: 'AgriTrace connecte 12 coopératives de café de spécialité à la blockchain d\'exportation',
      excerpt:
        "Le protocole de traçabilité garantit aux producteurs de Kigali une rémunération directe et transparente par contrat intelligent dès l'embarquement portuaire.",
      category: 'Innovation',
      location: 'Rwanda',
      countryFlag: '🇷🇼',
      publishedAt: new Date(Date.now() - 24 * 3600_000).toISOString(),
      readingTimeMinutes: 3,
      author: { name: 'Eric Gasana' },
      source: { name: 'Weetracker', url: 'https://weetracker.com' },
      variant: 'gradient',
      badgeText: 'AgriTrace Ledger 3.0',
    },
    {
      id: '5',
      slug: 'afrocode-800k-designers',
      title: 'AfroCode Studio lève 800 000 $ pour former 2 000 designers UI francophones',
      excerpt:
        "Ce tour de table a marqué une borne pour cette société ivoirienne et sénégalaise servant à ouvrir des hubs d'apprentissage à Yamoussoukro et Douala.",
      category: 'Startups',
      location: "Côte d'Ivoire",
      countryFlag: '🇨🇮',
      publishedAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
      readingTimeMinutes: 3,
      author: { name: 'Yannick Brou' },
      source: { name: 'JA Tech', url: 'https://www.jeuneafrique.com' },
      badgeText: '2 000 Designers UI',
    },
    {
      id: '6',
      slug: 'medikalog-reduction-ruptures',
      title: 'MedikaLog réduit de 40% les ruptures de stock d\'antipaludéens dans 80 dispensaires',
      excerpt:
        "Grâce à des alertes automatiques par SMS et une logistique collaborative entre pharmacies rurales, la jeune pousse de Cotonou prouve l'impact de l'IoT léger.",
      category: 'Technologie',
      location: 'Bénin',
      countryFlag: '🇧🇯',
      publishedAt: new Date(Date.now() - 40 * 3600_000).toISOString(),
      readingTimeMinutes: 4,
      author: { name: 'Fabienne Tossou' },
      source: { name: 'SciDev.Net', url: 'https://scidev.net' },
      variant: 'alert',
      badgeText: '-40% Ruptures Santé',
    },
    {
      id: '7',
      slug: 'afrimakers-demo-day-2025',
      title: 'AfriMakers Demo Day 2025 : 20 pépites africaines présentent leurs solutions à...',
      excerpt:
        "L'événement hybride réunira fondateurs, investisseurs, à l'impact et décideurs publics pour deux journées d'échanges et de démos en direct.",
      category: 'Evenements',
      location: 'Ghana',
      countryFlag: '🇬🇭',
      publishedAt: new Date(Date.now() - 60 * 3600_000).toISOString(),
      readingTimeMinutes: 2,
      author: { name: 'Kwame Asante' },
      source: { name: 'Ventureburn', url: 'https://ventureburn.com' },
      badgeText: 'Demo Day Accra 2025',
    },
  ];
}

export const metadata = {
  title: "L'actualité tech africaine | AfriMakers",
  description:
    "Découvrez les dernières nouvelles des startups, des technologies et de l'innovation en Afrique. Sources vérifiées, dépêches et analyses.",
};

export default async function ActualitesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* En-tête */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-orange-500">
            <span>●</span> Sélection éditoriale & veille tech
          </p>
          <h1 className="mb-2 text-3xl font-bold text-gray-900 lg:text-4xl">
            L&apos;actualit&eacute; tech africaine
          </h1>
          <p className="max-w-2xl text-sm text-gray-500">
            Découvrez les dernières nouvelles des startups, des technologies et de l&apos;innovation en Afrique.
          </p>
        </div>
        <Link
          href="/proposer-actualite"
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Proposer une actualité
        </Link>
      </div>

      {/* Filtres + Feed */}
      <Suspense fallback={<NewsFeedSkeleton />}>
        <NewsFeedSection />
      </Suspense>

      {/* CTA bas de page */}
      <NewsCTA />
    </main>
  );
}

function NewsFeedSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="h-12 w-full animate-pulse rounded-xl bg-gray-100" />
      <div className="h-6 w-64 animate-pulse rounded bg-gray-100" />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    </div>
  );
}

async function NewsFeedSection() {
  const articles = await getNews();
  const featured = articles.find((a) => a.isFeatured) ?? articles[0];
  const rest = articles.filter((a) => a.id !== featured.id);

  return <NewsFeed articles={rest} />;
}