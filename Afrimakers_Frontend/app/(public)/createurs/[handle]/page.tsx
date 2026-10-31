import { notFound } from "next/navigation";
import { PublicProfileView } from "@/components/public/createurs/PublicProfileView";
import type { Creator } from "@/types/creator";

type Params = { params: Promise<{ handle: string }> };

export const instant = false;

export default async function PublicProfilePage({ params }: Params) {
  const { handle } = await params;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  const res = await fetch(`${base}/v1/creators/${handle}`, { cache: "no-store" });
  if (!res.ok) notFound();
  const u = await res.json();
  const profile = {
    handle: u.handle,
    fullName: u.display_name || u.handle,
    headline: u.headline || "",
    bio: u.bio || "",
    city: u.city || "",
    country: u.country || "",
    countryFlag: "",
    joinedAt: new Date().toISOString(),
    isVerified: false,
    stats: { projectsCount: 0, supports: 0, followers: 0, following: 0 },
    stack: (u.skills ?? []).map((s: string) => ({ label: s, value: s })),
    socials: { website: u.website, github: u.github, linkedin: u.linkedin, twitter: u.twitter },
  };
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <PublicProfileView profile={profile as any} projects={[]} />
    </main>
  );
}