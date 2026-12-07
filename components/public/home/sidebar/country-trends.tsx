// components/public/home/sidebar/country-trends.tsx
import Link from "next/link";
import { countryByCode } from "@/lib/african-countries";

type Props = {
  /** Pays les plus représentés (code ISO + nombre de projets publiés). */
  countries: { code: string; count: number }[];
};

export default function CountryTrends({ countries }: Props) {
  // Rien à montrer tant qu'aucun projet publié n'indique son pays.
  if (countries.length === 0) return null;
  const max = Math.max(...countries.map((c) => c.count));

  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Tendances par pays</h3>
        <span className="text-xs text-[#475467]">Top {countries.length}</span>
      </div>
      <ul className="mt-4 space-y-4">
        {countries.map((item) => {
          const country = countryByCode(item.code);
          return (
            <li key={item.code} className="flex items-center gap-3">
              <span className="text-xl">{country?.flag ?? "🌍"}</span>
              <span className="w-24 shrink-0 truncate text-sm font-medium">{country?.name ?? item.code}</span>
              <span className="w-16 shrink-0 text-right text-xs text-[#475467]">
                {item.count} projet{item.count > 1 ? "s" : ""}
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F2F4F7]">
                <span
                  className="block h-full rounded-full bg-[#FF6154]"
                  style={{ width: `${(item.count / max) * 100}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
      <Link
        href="/projets"
        className="mt-5 block text-center text-xs font-semibold text-[#475467] hover:text-[#FF6154]"
      >
        Explorer les projets par pays →
      </Link>
    </div>
  );
}
