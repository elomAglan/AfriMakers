// app/(public)/proposer-actualite/page.tsx
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProposeNewsForm } from "@/components/public/actualites/ProposeNewsForm";

export const metadata = {
  title: "Proposer une actualité | AfriMakers",
  description: "Partagez une information tech africaine avec la communauté. Chaque proposition est relue par la rédaction.",
};

export default function ProposerActualitePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8 lg:py-10">
      <Link
        href="/actualites"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" /> Actualités
      </Link>
      <div className="mb-8 mt-3">
        <h1 className="text-2xl font-bold text-gray-900 lg:text-3xl">Proposer une actualité</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-500">
          Un lancement, une levée de fonds, un partenariat ? Partagez-le avec sa source : la rédaction le relit avant
          publication.
        </p>
      </div>
      <ProposeNewsForm />
    </main>
  );
}
