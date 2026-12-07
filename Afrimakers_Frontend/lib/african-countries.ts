// Codes ISO 3166-1 alpha-2 des pays de `COUNTRIES` (lib/data.ts), mêmes noms.
// Le backend stocke le code (products.country_code) ; l'affichage utilise le nom.
import { COUNTRIES } from "@/lib/data";

const CODE_BY_NAME: Record<string, string> = {
  "Algérie": "DZ", "Angola": "AO", "Bénin": "BJ", "Botswana": "BW", "Burkina Faso": "BF",
  "Burundi": "BI", "Cameroun": "CM", "Cap-Vert": "CV", "Centrafrique": "CF", "Tchad": "TD",
  "Comores": "KM", "Congo": "CG", "RD Congo": "CD", "Côte d'Ivoire": "CI", "Djibouti": "DJ",
  "Égypte": "EG", "Guinée équatoriale": "GQ", "Érythrée": "ER", "Eswatini": "SZ", "Éthiopie": "ET",
  "Gabon": "GA", "Gambie": "GM", "Ghana": "GH", "Guinée": "GN", "Guinée-Bissau": "GW",
  "Kenya": "KE", "Lesotho": "LS", "Liberia": "LR", "Libye": "LY", "Madagascar": "MG",
  "Malawi": "MW", "Mali": "ML", "Mauritanie": "MR", "Maurice": "MU", "Maroc": "MA",
  "Mozambique": "MZ", "Namibie": "NA", "Niger": "NE", "Nigeria": "NG", "Rwanda": "RW",
  "São Tomé-et-Príncipe": "ST", "Sénégal": "SN", "Seychelles": "SC", "Sierra Leone": "SL",
  "Somalie": "SO", "Afrique du Sud": "ZA", "Soudan du Sud": "SS", "Soudan": "SD",
  "Tanzanie": "TZ", "Togo": "TG", "Tunisie": "TN", "Ouganda": "UG", "Zambie": "ZM", "Zimbabwe": "ZW",
};

export type AfricanCountry = { code: string; name: string; flag: string };

/** Triés par nom, pour les listes déroulantes. */
export const AFRICAN_COUNTRIES: AfricanCountry[] = COUNTRIES.map((c) => ({
  code: CODE_BY_NAME[c.name],
  name: c.name,
  flag: c.flag,
}))
  .filter((c) => c.code)
  .sort((a, b) => a.name.localeCompare(b.name, "fr"));

export function countryByCode(code: string | null | undefined): AfricanCountry | undefined {
  if (!code) return undefined;
  const upper = code.toUpperCase();
  return AFRICAN_COUNTRIES.find((c) => c.code === upper);
}
