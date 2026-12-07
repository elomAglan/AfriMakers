export const instant = false;


import { CreatorExplorer } from '@/components/public/createurs/CreatorExplorer';
import { CreatorCTA } from '@/components/public/createurs/CreatorCTA';
import { Creator } from '@/types/creator';
import { Users, Globe } from 'lucide-react';
import { SERVER_API_BASE } from "@/lib/server-api";

type ApiCreator = {
  id: string;
  handle: string;
  display_name: string;
  avatar_url: string;
  country: string;
  headline: string;
  bio: string;
  skills?: string[];
  projects_count?: number;
};
type ApiCountry = { code: string; name: string; flag: string };

async function getCreators(limit = 20, offset = 0): Promise<Creator[]> {
  const base = SERVER_API_BASE;
  try {
    const [creatorsRes, countriesRes] = await Promise.all([
      fetch(`${base}/v1/creators?limit=${limit}&offset=${offset}`, { cache: "no-store" }),
      fetch(`${base}/v1/countries`, { cache: "no-store" }),
    ]);
    const creators = (await creatorsRes.json()) as ApiCreator[];
    const countries = (await countriesRes.json()) as ApiCountry[];
    const flagMap = new Map(countries.map((c) => [c.code, c.flag]));
    const nameMap = new Map(countries.map((c) => [c.code, c.name]));
    return creators.map((c) => ({
      id: c.id,
      name: c.display_name || c.handle,
      handle: c.handle,
      role: c.headline || "Créateur",
      // Pays vide = non renseigné (et non « 🌍 » seul sur la carte).
      location: c.country ? `${nameMap.get(c.country) ?? c.country}` : "",
      countryFlag: c.country ? (flagMap.get(c.country) ?? "🌍") : "",
      avatarUrl: c.avatar_url || undefined,
      bio: c.bio || "",
      skills: c.skills ?? [],
      projectCount: c.projects_count ?? 0,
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

export default async function CreateursPage() {
  const creators = await getCreators(10000, 0);
  const totalCount = creators.length;
  // Seuls les pays renseignés comptent.
  const countriesCount = new Set(creators.map((c) => c.location).filter(Boolean)).size;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
      {/* En-tête */}
      <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
        <div>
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
              <p className="text-lg font-bold text-gray-900">{totalCount}</p>
              <p className="text-[10px] uppercase text-gray-500">Créateur{totalCount > 1 ? "s" : ""} inscrit{totalCount > 1 ? "s" : ""}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-gray-100 bg-white px-5 py-3">
            <Globe className="h-4 w-4 text-orange-500" />
            <div>
              <p className="text-lg font-bold text-gray-900">{countriesCount}</p>
              <p className="text-[10px] uppercase text-gray-500">Pays représenté{countriesCount > 1 ? "s" : ""}</p>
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