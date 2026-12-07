// app/(public)/charte-editoriale/page.tsx
import Link from "next/link";
import { ArrowLeft, Ban, CheckCircle2, Clock, ShieldCheck } from "lucide-react";
import { NEWS_CATEGORIES, categoryLabel } from "@/lib/news";

export const metadata = {
  title: "Charte éditoriale | AfriMakers",
  description: "Ce que la rédaction AfriMakers publie, comment les propositions sont relues et pourquoi elles peuvent être refusées.",
};

const ACCEPTED = [
  "Lancements de produits, nouvelles versions et ouvertures de marché de startups africaines.",
  "Levées de fonds, acquisitions et partenariats, avec des chiffres sourcés.",
  "Politiques publiques, régulation et infrastructures numériques sur le continent.",
  "Événements tech (salons, hackathons, programmes d'accélération) ouverts au public.",
];

const REFUSED = [
  "Source non vérifiable ou introuvable : un lien vers l'article d'origine est obligatoire.",
  "Contenu promotionnel plutôt qu'informatif (publicité, offre commerciale, communiqué sans information nouvelle).",
  "Information déjà publiée sur AfriMakers : un même article d'origine n'est accepté qu'une fois.",
  "Hors sujet : l'information ne concerne pas la tech africaine.",
  "Propos haineux, diffamatoires ou trompeurs, et images dont vous n'avez pas les droits.",
];

const STEPS = [
  { label: "En relecture", text: "Votre proposition attend la rédaction. Elle n'est pas visible sur le site." },
  { label: "Publiée", text: "Elle apparaît dans les Actualités. La rédaction peut corriger le titre ou le résumé pour plus de clarté." },
  { label: "Refusée", text: "Elle n'est pas publiée. Le motif du refus est indiqué dans « Mes propositions »." },
  { label: "Dépubliée", text: "Une actualité publiée peut être retirée si elle s'avère inexacte ou obsolète." },
];

export default function CharteEditorialePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 lg:px-8 lg:py-10">
      <Link href="/actualites" className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" /> Actualités
      </Link>

      <h1 className="mt-3 text-2xl font-bold text-gray-900 lg:text-3xl">Charte éditoriale</h1>
      <p className="mt-3 text-gray-600">
        Les Actualités AfriMakers partagent des informations factuelles et sourcées sur la tech africaine. Chaque
        proposition de la communauté est relue par la rédaction avant d&apos;être publiée.
      </p>

      <Section icon={<CheckCircle2 className="h-5 w-5 text-emerald-600" />} title="Ce que nous publions">
        <List items={ACCEPTED} />
        <p className="mt-4 text-sm text-gray-600">
          Catégories : {NEWS_CATEGORIES.map(categoryLabel).join(", ")}.
        </p>
      </Section>

      <Section icon={<ShieldCheck className="h-5 w-5 text-emerald-600" />} title="Les règles d'une bonne proposition">
        <List
          items={[
            "Un titre factuel (10 à 200 caractères) et un résumé qui dit qui, quoi et où (30 à 500 caractères).",
            "Le lien de l'article d'origine : article de presse, communiqué officiel ou billet de l'entreprise.",
            "Vos propres mots : ne copiez pas l'article d'origine, résumez-le.",
            "Une image seulement si vous avez le droit de la diffuser, avec son crédit en légende.",
            "5 propositions au maximum par 24 heures et par compte.",
          ]}
        />
        <p className="mt-4 text-sm text-gray-600">
          Le badge <span className="font-semibold">« source vérifiée »</span> signifie qu&apos;un membre de la
          rédaction a lu l&apos;article d&apos;origine et qu&apos;il confirme l&apos;information.
        </p>
      </Section>

      <Section icon={<Ban className="h-5 w-5 text-red-500" />} title="Motifs de refus">
        <List items={REFUSED} />
      </Section>

      <Section icon={<Clock className="h-5 w-5 text-orange-500" />} title="Le suivi de vos propositions">
        <ol className="space-y-3">
          {STEPS.map((s) => (
            <li key={s.label} className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">{s.label} :</span> {s.text}
            </li>
          ))}
        </ol>
      </Section>

      <div className="mt-10 flex flex-col gap-2 sm:flex-row">
        <Link
          href="/proposer-actualite"
          className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Proposer une actualité
        </Link>
        <Link
          href="/mes-propositions"
          className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Suivre mes propositions
        </Link>
      </div>
    </main>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-gray-900">
        {icon} {title}
      </h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-2 text-sm text-gray-600">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gray-300" />
          {t}
        </li>
      ))}
    </ul>
  );
}
