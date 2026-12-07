// components/public/home/hero.tsx
type Props = {
  /** null pendant le chargement. */
  stats: { projects: number; creators: number } | null;
};

const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function Hero({ stats }: Props) {
  return (
    <section>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[44px]">
            Découvrez les innovations et projets numériques africains
          </h1>
          <p className="mt-3 text-base leading-7 text-[#475467]">
            Chaque jour, explorez les outils, applications et solutions
            open-source créés par des talents de tout le continent.
          </p>
        </div>

        <div className="flex shrink-0 divide-x divide-[#EAECF0] rounded-xl border border-[#EAECF0] bg-white shadow-sm">
          <div className="px-5 py-3">
            <p className="text-[11px] text-[#475467]">Projets répertoriés</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums">
              {stats ? fmt(stats.projects) : <Placeholder />}
            </p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] text-[#475467]">Créateurs inscrits</p>
            <p className="mt-0.5 text-xl font-extrabold tabular-nums text-[#FF6154]">
              {stats ? fmt(stats.creators) : <Placeholder />}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Placeholder() {
  return <span className="inline-block h-6 w-12 animate-pulse rounded bg-[#F2F4F7] align-middle" aria-label="Chargement" />;
}
