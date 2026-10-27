// app/(auth)/mon-profil/page.tsx
import { ProfileEditor } from "@/components/public/profil/ProfileEditor";
import { mockProfile } from "@/lib/profile";

export const metadata = {
  title: "Mon profil | AfriMakers",
  description: "Gérez votre profil de créateur sur AfriMakers.",
};

export default function MonProfilPage() {
  // ⚠️ Remplacer par la vraie donnée utilisateur (session)
  return <ProfileEditor initialData={mockProfile} />;
}