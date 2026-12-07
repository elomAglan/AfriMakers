// app/(auth)/layout.tsx
import { redirect } from "next/navigation";
// import { getCurrentUser } from "@/lib/auth";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ⚠️ Remplace par ta vraie vérification
  // const user = await getCurrentUser();
  // if (!user) redirect("/login?redirect=/mon-profil");

  return <>{children}</>;
}