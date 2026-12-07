// app/(auth)/mes-propositions/page.tsx
import { MySubmissions } from "@/components/public/actualites/MySubmissions";

export const metadata = {
  title: "Mes propositions | AfriMakers",
  description: "Suivez les actualités que vous avez proposées à la rédaction.",
};

export default function MesPropositionsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 lg:px-8 lg:py-10">
      <MySubmissions />
    </main>
  );
}
