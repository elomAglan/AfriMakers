import type { Project, ProjectCategory, ProjectDetail } from '@/types/project';
import { projectDetails } from '@/lib/project-details';

export type { Project, ProjectCategory, ProjectDetail };
export { projectDetails };

export const COUNTRIES = [
  { name: "Nigeria", flag: "🇳🇬" },
  { name: "Kenya", flag: "🇰🇪" },
  { name: "Sénégal", flag: "🇸🇳" },
  { name: "Tanzanie", flag: "🇹🇿" },
  { name: "Côte d'Ivoire", flag: "🇨🇮" },
  { name: "Ghana", flag: "🇬🇭" },
  { name: "Cameroun", flag: "🇨🇲" },
  { name: "Rwanda", flag: "🇷🇼" },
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

export const projects: Project[] = [
  {
    slug: "wavepay-core",
    name: "WavePay Core",
    badge: "Open Source",
    description:
      "Passerelle open-source de micro-paiement USSD et Mobile Money panafricain.",
    category: "Fintech",
    tags: ["Python", "USSD API"],
    creator: "Aminata Diallo",
    initials: "WP",
    city: "Dakar",
    country: "Sénégal",
    votes: 214,
    comments: 28,
    color: "bg-orange-100 text-orange-700",
    featured: true,
  },
  {
    slug: "shambaai",
    name: "ShambaAI",
    badge: "Hors-ligne",
    description:
      "Détection précoce hors-ligne des maladies des cultures vivrières par vision par ordinateur.",
    category: "AgriTech",
    tags: ["Flutter", "TensorFlow Lite"],
    creator: "Joseph Ochieng",
    initials: "SA",
    city: "Nairobi",
    country: "Kenya",
    votes: 189,
    comments: 19,
    color: "bg-green-100 text-green-700",
    featured: true,
  },
  {
    slug: "nuruhealth",
    name: "NuruHealth",
    description:
      "Téléconsultation rurale asynchrone par messages vocaux et IA locale en langues locales.",
    category: "HealthTech",
    tags: ["Whisper Swahili", "FastAPI"],
    creator: "Zawadi Ally",
    initials: "NH",
    city: "Dar es Salaam",
    country: "Tanzanie",
    votes: 156,
    comments: 34,
    color: "bg-purple-100 text-purple-700",
    featured: true,
  },
  {
    slug: "afrocode-studio",
    name: "AfroCode Studio",
    badge: "Léger 3G",
    description:
      "Composants web UI ultra-légers optimisés pour connexions à faible débit 3G/4G.",
    category: "DevTools",
    tags: ["Tailwind", "Web Components"],
    creator: "Yannick Brou",
    initials: "AC",
    city: "Abidjan",
    country: "Côte d'Ivoire",
    votes: 128,
    comments: 14,
    color: "bg-indigo-100 text-indigo-700",
    featured: true,
  },
  {
    slug: "solarflow-iot",
    name: "SolarFlow IoT",
    description:
      "Maintenance prédictive par micro-capteurs pour mini-réseaux solaires ruraux.",
    category: "Énergie & Climat",
    tags: ["ESP32", "MQTT"],
    creator: "Kofi Appiah",
    initials: "SF",
    city: "Accra",
    country: "Ghana",
    votes: 112,
    comments: 9,
    color: "bg-yellow-100 text-yellow-700",
    featured: true,
  },
  {
    slug: "bantulingo",
    name: "BantuLingo",
    badge: "Mobile App",
    description:
      "Application d'apprentissage des langues vernaculaires d'Afrique centrale.",
    category: "EdTech",
    tags: ["React Native", "Supabase"],
    creator: "Madeleine Ndongo",
    initials: "BL",
    city: "Yaoundé",
    country: "Cameroun",
    votes: 74,
    comments: 11,
    color: "bg-blue-100 text-blue-700",
    featured: false,
  },
  {
    slug: "agritrace",
    name: "AgriTrace",
    description:
      "Traçabilité de coopératives de café et cacao via QR code décentralisé.",
    category: "AgriTech",
    tags: ["Supply Chain", "Polygon", "Next.js"],
    creator: "Eric Gasana",
    initials: "AT",
    city: "Kigali",
    country: "Rwanda",
    votes: 62,
    comments: 7,
    color: "bg-emerald-100 text-emerald-700",
    featured: false,
  },
  {
    slug: "kazihub",
    name: "KaziHub",
    description:
      "Mentorat pair-à-pair pour jeunes développeurs web africains.",
    category: "Communauté",
    tags: ["Node.js", "WebRTC"],
    creator: "Tunde Adebayo",
    initials: "KH",
    city: "Lagos",
    country: "Nigeria",
    votes: 53,
    comments: 16,
    color: "bg-pink-100 text-pink-700",
    featured: false,
  },
];