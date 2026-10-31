import Link from "next/link";

const COUNTRIES = [
  { name: "Nigeria", flag: "🇳🇬" },
  { name: "Kenya", flag: "🇰🇪" },
  { name: "Sénégal", flag: "🇸🇳" },
  { name: "Tanzanie", flag: "🇹🇿" },
  { name: "Côte d'Ivoire", flag: "🇨🇮" },
  { name: "Ghana", flag: "🇬🇭" },
  { name: "Cameroun", flag: "🇨🇲" },
  { name: "Rwanda", flag: "🇷🇼" },
];

const flagOf = (country: string) =>
  COUNTRIES.find((c) => c.name === country)?.flag ?? "🌍";

const COUNTRY_TRENDS = [
  { country: "Nigeria", count: 342 },
  { country: "Kenya", count: 215 },
  { country: "Sénégal", count: 128 },
  { country: "Rwanda", count: 94 },
  { country: "Côte d'Ivoire", count: 87 },
];

export default function CountryTrends() {
  const maxTrend = Math.max(...COUNTRY_TRENDS.map((c) => c.count));

  return (
    <div className="rounded-2xl border border-[#EAECF0] bg-white p-5">
      <div className="flex items-center justify-between">
        <h3 className="font-bold">Tendances par pays</h3>
        <span className="text-xs text-[#475467]">Top 5</span>
      </div>
      <ul className="mt-4 space-y-4">
        {COUNTRY_TRENDS.map((item) => (
          <li key={item.country} className="flex items-center gap-3">
            <span className="text-xl">{flagOf(item.country)}</span>
            <span className="w-24 shrink-0 text-sm font-medium">
              {item.country}
            </span>
            <span className="w-16 shrink-0 text-right text-xs text-[#475467]">
              {item.count} projets
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F2F4F7]">
              <span
                className="block h-full rounded-full bg-[#FF6154]"
                style={{ width: `${(item.count / maxTrend) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      <Link
        href="/projets"
        className="mt-5 block text-center text-xs font-semibold text-[#475467] hover:text-[#FF6154]"
      >
        Voir tous les pays représentés →
      </Link>
    </div>
  );
}