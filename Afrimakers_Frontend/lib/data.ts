import type { Project, ProjectCategory, ProjectDetail } from '@/types/project';

export type { Project, ProjectCategory, ProjectDetail };

export const COUNTRIES = [
  { name: "Algérie", flag: "🇩🇿" }, { name: "Angola", flag: "🇦🇴" }, { name: "Bénin", flag: "🇧🇯" },
  { name: "Botswana", flag: "🇧🇼" }, { name: "Burkina Faso", flag: "🇧🇫" }, { name: "Burundi", flag: "🇧🇮" },
  { name: "Cameroun", flag: "🇨🇲" }, { name: "Cap-Vert", flag: "🇨🇻" }, { name: "Centrafrique", flag: "🇨🇫" },
  { name: "Tchad", flag: "🇹🇩" }, { name: "Comores", flag: "🇰🇲" }, { name: "Congo", flag: "🇨🇬" },
  { name: "RD Congo", flag: "🇨🇩" }, { name: "Côte d'Ivoire", flag: "🇨🇮" }, { name: "Djibouti", flag: "🇩🇯" },
  { name: "Égypte", flag: "🇪🇬" }, { name: "Guinée équatoriale", flag: "🇬🇶" }, { name: "Érythrée", flag: "🇪🇷" },
  { name: "Eswatini", flag: "🇸🇿" }, { name: "Éthiopie", flag: "🇪🇹" }, { name: "Gabon", flag: "🇬🇦" },
  { name: "Gambie", flag: "🇬🇲" }, { name: "Ghana", flag: "🇬🇭" }, { name: "Guinée", flag: "🇬🇳" },
  { name: "Guinée-Bissau", flag: "🇬🇼" }, { name: "Kenya", flag: "🇰🇪" }, { name: "Lesotho", flag: "🇱🇸" },
  { name: "Liberia", flag: "🇱🇷" }, { name: "Libye", flag: "🇱🇾" }, { name: "Madagascar", flag: "🇲🇬" },
  { name: "Malawi", flag: "🇲🇼" }, { name: "Mali", flag: "🇲🇱" }, { name: "Mauritanie", flag: "🇲🇷" },
  { name: "Maurice", flag: "🇲🇺" }, { name: "Maroc", flag: "🇲🇦" }, { name: "Mozambique", flag: "🇲🇿" },
  { name: "Namibie", flag: "🇳🇦" }, { name: "Niger", flag: "🇳🇪" }, { name: "Nigeria", flag: "🇳🇬" },
  { name: "Rwanda", flag: "🇷🇼" }, { name: "São Tomé-et-Príncipe", flag: "🇸🇹" }, { name: "Sénégal", flag: "🇸🇳" },
  { name: "Seychelles", flag: "🇸🇨" }, { name: "Sierra Leone", flag: "🇸🇱" }, { name: "Somalie", flag: "🇸🇴" },
  { name: "Afrique du Sud", flag: "🇿🇦" }, { name: "Soudan du Sud", flag: "🇸🇸" }, { name: "Soudan", flag: "🇸🇩" },
  { name: "Tanzanie", flag: "🇹🇿" }, { name: "Togo", flag: "🇹🇬" }, { name: "Tunisie", flag: "🇹🇳" },
  { name: "Ouganda", flag: "🇺🇬" }, { name: "Zambie", flag: "🇿🇲" }, { name: "Zimbabwe", flag: "🇿🇼" },
];

export const flagOf = (country: string) =>
  COUNTRIES.find((c) => c.name === country)?.flag ?? "🌍";

export const CATEGORIES: ProjectCategory[] = [
  "Fintech",
  "AgriTech",
  "HealthTech",
  "EdTech",
  "DevTools",
  "Énergie & Climat",
  "Communauté",
];
