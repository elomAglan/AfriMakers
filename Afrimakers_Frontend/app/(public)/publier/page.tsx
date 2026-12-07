// app/(public)/publier/page.tsx
import { PublishWizard } from "@/components/public/publier/PublishWizard";

export const metadata = {
  title: "Publier un projet | AfriMakers",
  description: "Partagez votre projet avec la communauté tech africaine.",
};

export default function PublierPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 lg:px-8">
      <div className="mb-8">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-primary">
          <span>●</span> Publier un projet
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
          Partagez votre projet avec l&apos;Afrique
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-500">
          En 3 étapes rapides, donnez de la visibilité à votre solution numérique.
        </p>
      </div>

      <PublishWizard />
    </main>
  );
}