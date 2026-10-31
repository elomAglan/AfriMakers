import { Rocket, UserPlus } from 'lucide-react';
import AuthTrigger from '@/components/auth/auth-trigger';
import PublishButton from '@/components/public/publish-button';

export function CreatorCTA() {
  return (
    <section className="mt-12 overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50 p-8 lg:p-10">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
        <div className="max-w-2xl">
          <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-orange-500">
            <Rocket className="h-3.5 w-3.5" />
            Mise en avant panafricaine
          </p>
          <h2 className="mb-3 text-2xl font-bold leading-tight text-gray-900 lg:text-3xl">
            Vous créez des solutions numériques en Afrique ?
          </h2>
          <p className="text-sm leading-relaxed text-gray-600">
            Rejoignez une communauté bienveillante d&apos;ingénieurs, fondateurs et designers.
            Donnez de la visibilité à vos produits, trouvez des testeurs engagés et
            connectez-vous avec l&apos;écosystème tech continental.
          </p>
        </div>

        <div className="flex flex-shrink-0 flex-col gap-3 sm:flex-row">
          <AuthTrigger
            view="signup"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted"
          >
            <UserPlus className="h-4 w-4" />
            Rejoindre l&apos;annuaire
          </AuthTrigger>
          <PublishButton />
        </div>
      </div>
    </section>
  );
}