// app/(auth)/mes-projets/page.tsx
import { MyProjectsDashboard } from "@/components/public/mes-projets/MyProjectsDashboard";
import { mockMyProjects } from "@/lib/my-projects";

export const metadata = {
  title: "Mes projets | AfriMakers",
  description: "Gérez vos projets publiés sur AfriMakers.",
};

export default function MesProjetsPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
      <MyProjectsDashboard projects={mockMyProjects} />
    </main>
  );
}