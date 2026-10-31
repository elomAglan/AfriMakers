export const instant = false;


import { CreatorExplorer } from '@/components/public/createurs/CreatorExplorer';
import { CreatorCTA } from '@/components/public/createurs/CreatorCTA';
import { Creator } from '@/types/creator';
import { Users, Globe } from 'lucide-react';

async function getCreators(limit = 20, offset = 0): Promise<Creator[]> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  try {
    const [creatorsRes, countriesRes] = await Promise.all([
      fetch(`${base}/v1/creators?limit=${limit}&offset=${offset}`, { cache: "no-store" }),
      fetch(`${base}/v1/countries`, { cache: "no-store" }),
    ]);
    const creators = await creatorsRes.json();
    const countries = await countriesRes.json();
    const flagMap = new Map(countries.map((c: any) => [c.code, c.flag]));
    const nameMap = new Map(countries.map((c: any) => [c.code, c.name]));
    return creators.map((c: any) => ({
      id: c.id,
      name: c.display_name || c.handle,
      role: c.headline || "Créateur",
      location: `${nameMap.get(c.country) ?? c.country}`,
      countryFlag: flagMap.get(c.country) ?? "🌍",
      avatarUrl: c.avatar_url || undefined,
      bio: c.headline || "",
      skills: [],
      projectCount: 0,
      linkedProject: { name: "", href: "#" },
      profileHref: `/createurs/${c.handle}`,
    }));
  } catch {
    return [];
  }
}

export const metadata = {
  title: 'Découvrez les créateurs | AfriMakers',
  description:
    "Explorez les profils des développeurs, designers, fondateurs et créateurs de solutions numériques à travers l'Afrique.",
};

type PageProps = { searchParams: Promise<{ page?: string }> };

export default async function CreateursPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const creators = await getCreators(10000, 0);
  const totalCount = creators.length;
  const countriesCount = new Set(creators.map((c) => c.location)).size;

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
              <p className="text-lg font-bold text-gray-900">{creators.length}+</p>
              <p className="text-[10px] uppercase text-gray-500">Créateurs inscrits</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-5 py-3">
            <Globe className="h-4 w-4 text-orange-500" />
            <div>
              <p className="text-lg font-bold text-gray-900">{countriesCount}</p>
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