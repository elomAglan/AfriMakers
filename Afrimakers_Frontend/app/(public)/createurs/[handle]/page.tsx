import { notFound } from "next/navigation";
import { PublicProfileView } from "@/components/public/createurs/PublicProfileView";
import type { PublicProfile, PublicProjectCard } from "@/types/public-profile";
import type { ApiProductCard } from "@/lib/api";
import { countryByCode } from "@/lib/african-countries";
import { cardToProject } from "@/lib/projects";
import { SERVER_API_BASE } from "@/lib/server-api";

type Params = { params: Promise<{ handle: string }> };

export const instant = false;

const API = SERVER_API_BASE;

/** Profil tel que renvoyé par GET /v1/creators/{handle}. */
type ApiCreator = {
  handle: string;
  display_name?: string;
  headline?: string;
  bio?: string;
  avatar_url?: string;
  city?: string;
  country?: string;
  skills?: string[] | null;
  website?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
  created_at?: string;
};

async function fetchCreator(handle: string): Promise<ApiCreator | null> {
  try {
    const res = await fetch(`${API}/v1/creators/${encodeURIComponent(handle)}`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as ApiCreator) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Params) {
  const { handle } = await params;
  const u = await fetchCreator(handle);
  if (!u) return { title: "Créateur introuvable | AfriMakers" };
  const name = u.display_name || u.handle;
  const description = u.headline || u.bio?.slice(0, 160) || `Les projets de ${name} sur AfriMakers.`;
  return {
    title: `${name} (@${u.handle}) | AfriMakers`,
    description,
    openGraph: { title: name, description, type: "profile", ...(u.avatar_url ? { images: [u.avatar_url] } : {}) },
  };
}

export default async function PublicProfilePage({ params }: Params) {
  const { handle } = await params;
  const [u, cards] = await Promise.all([
    fetchCreator(handle),
    fetch(`${API}/v1/creators/${encodeURIComponent(handle)}/products`, { cache: "no-store" })
      .then(async (r) => (r.ok ? ((await r.json()) as { items: ApiProductCard[] }).items : []))
      .catch(() => [] as ApiProductCard[]),
  ]);
  if (!u) notFound();

  const country = countryByCode(u.country);
  const projects: PublicProjectCard[] = cards.map((c) => ({
    ...cardToProject(c),
    status: "live",
    launchedAt: c.launchDate ?? c.createdAt,
  }));
  const profile: PublicProfile = {
    handle: u.handle,
    fullName: u.display_name || u.handle,
    headline: u.headline || "",
    bio: u.bio || "",
    avatarUrl: u.avatar_url || undefined,
    city: u.city || "",
    country: country?.name ?? "",
    countryFlag: country?.flag ?? "",
    joinedAt: u.created_at ?? "",
    isVerified: false,
    stats: {
      projectsCount: projects.length,
      supports: cards.reduce((sum, c) => sum + c.votes, 0),
      comments: cards.reduce((sum, c) => sum + c.comments, 0),
    },
    stack: (u.skills ?? []).map((s) => ({ label: s, value: s })),
    socials: { website: u.website, github: u.github, linkedin: u.linkedin, twitter: u.twitter },
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <PublicProfileView profile={profile} projects={projects} />
    </main>
  );
}
