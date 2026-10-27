// app/(public)/createurs/[handle]/page.tsx
import { notFound } from "next/navigation";
import { PublicProfileView } from "@/components/public/createurs/PublicProfileView";
import { mockPublicProfile, mockPublicProjects } from "@/lib/public-profiles";

type Params = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Params) {
  const { handle } = await params;
  if (handle !== mockPublicProfile.handle) {
    return { title: "Créateur introuvable | AfriMakers" };
  }
  return {
    title: `${mockPublicProfile.fullName} (@${mockPublicProfile.handle}) — AfriMakers`,
    description: mockPublicProfile.bio,
  };
}

export const instant = false;

export default async function PublicProfilePage({ params }: Params) {
  const { handle } = await params;
  if (handle !== mockPublicProfile.handle) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <PublicProfileView profile={mockPublicProfile} projects={mockPublicProjects} />
    </main>
  );
}