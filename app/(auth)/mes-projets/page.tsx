// app/(auth)/mes-projets/page.tsx
import { MyProjectsLoader } from "@/components/public/mes-projets/MyProjectsLoader";

export const metadata = {
  title: "Mes projets | AfriMakers",
  description: "Gérez vos projets publiés sur AfriMakers.",
};

export default function MesProjetsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <MyProjectsLoader />
    </main>
  );
}
