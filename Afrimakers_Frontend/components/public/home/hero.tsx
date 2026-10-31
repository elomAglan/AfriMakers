const STATS = { projects: "1 280+", creators: "3 450" };

export default function Hero() {
  return (
    <section>
      <span className="inline-flex items-center gap-2 rounded-full border border-[#EAECF0] bg-white px-3 py-1.5 text-xs font-semibold text-[#475467]">
        <span className="h-2 w-2 rounded-full bg-[#FF6154]" />
        Écosystème tech panafricain • Publication ouverte
      </span>

      <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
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
            <p className="mt-0.5 text-xl font-extrabold">{STATS.projects}</p>
          </div>
          <div className="px-5 py-3">
            <p className="text-[11px] text-[#475467]">Créateurs actifs</p>
            <p className="mt-0.5 text-xl font-extrabold text-[#FF6154]">
              {STATS.creators}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}