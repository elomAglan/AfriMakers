// Technologies proposées à l'étape « Fonctionnalités & Technos » de la publication.
// Le rôle sert d'étiquette (« React · Frontend ») ; une techno saisie hors
// catalogue est acceptée avec le rôle « Autre ».

export type TechRole =
  | "Frontend"
  | "Backend"
  | "Mobile"
  | "Base de données"
  | "Cloud & DevOps"
  | "IA & Data"
  | "Paiement"
  | "Outils"
  | "Autre";

export type TechEntry = { name: string; role: TechRole };

export const TECH_CATALOG: TechEntry[] = [
  // Frontend
  { name: "React", role: "Frontend" },
  { name: "Next.js", role: "Frontend" },
  { name: "Vue.js", role: "Frontend" },
  { name: "Nuxt", role: "Frontend" },
  { name: "Angular", role: "Frontend" },
  { name: "Svelte", role: "Frontend" },
  { name: "Tailwind CSS", role: "Frontend" },
  { name: "TypeScript", role: "Frontend" },
  { name: "JavaScript", role: "Frontend" },
  { name: "HTML/CSS", role: "Frontend" },
  // Backend
  { name: "Node.js", role: "Backend" },
  { name: "Express", role: "Backend" },
  { name: "NestJS", role: "Backend" },
  { name: "Python", role: "Backend" },
  { name: "Django", role: "Backend" },
  { name: "FastAPI", role: "Backend" },
  { name: "Flask", role: "Backend" },
  { name: "Go", role: "Backend" },
  { name: "PHP", role: "Backend" },
  { name: "Laravel", role: "Backend" },
  { name: "Java", role: "Backend" },
  { name: "Spring Boot", role: "Backend" },
  { name: "Ruby on Rails", role: "Backend" },
  { name: ".NET", role: "Backend" },
  { name: "Rust", role: "Backend" },
  // Mobile
  { name: "Flutter", role: "Mobile" },
  { name: "React Native", role: "Mobile" },
  { name: "Kotlin", role: "Mobile" },
  { name: "Swift", role: "Mobile" },
  { name: "Expo", role: "Mobile" },
  // Données
  { name: "PostgreSQL", role: "Base de données" },
  { name: "MySQL", role: "Base de données" },
  { name: "MongoDB", role: "Base de données" },
  { name: "Redis", role: "Base de données" },
  { name: "SQLite", role: "Base de données" },
  { name: "Firebase", role: "Base de données" },
  { name: "Supabase", role: "Base de données" },
  // Cloud & DevOps
  { name: "Docker", role: "Cloud & DevOps" },
  { name: "Kubernetes", role: "Cloud & DevOps" },
  { name: "AWS", role: "Cloud & DevOps" },
  { name: "Google Cloud", role: "Cloud & DevOps" },
  { name: "Azure", role: "Cloud & DevOps" },
  { name: "Vercel", role: "Cloud & DevOps" },
  { name: "Netlify", role: "Cloud & DevOps" },
  { name: "GitHub Actions", role: "Cloud & DevOps" },
  // IA & Data
  { name: "TensorFlow", role: "IA & Data" },
  { name: "PyTorch", role: "IA & Data" },
  { name: "OpenAI API", role: "IA & Data" },
  { name: "Hugging Face", role: "IA & Data" },
  { name: "Pandas", role: "IA & Data" },
  // Paiement
  { name: "Mobile Money", role: "Paiement" },
  { name: "Flutterwave", role: "Paiement" },
  { name: "Paystack", role: "Paiement" },
  { name: "Stripe", role: "Paiement" },
  { name: "CinetPay", role: "Paiement" },
  // Outils
  { name: "USSD", role: "Outils" },
  { name: "Twilio", role: "Outils" },
  { name: "Figma", role: "Outils" },
  { name: "Notion", role: "Outils" },
  { name: "WordPress", role: "Outils" },
];

/** Proposées en un clic tant que le projet n'en a aucune de cette liste. */
export const POPULAR_TECH = [
  "React",
  "Next.js",
  "Flutter",
  "Node.js",
  "Python",
  "Firebase",
  "PostgreSQL",
  "Mobile Money",
];

const normalize = (s: string) => s.toLowerCase().replace(/[\s.\-_/]/g, "");

export function findTech(name: string): TechEntry | undefined {
  const key = normalize(name);
  return TECH_CATALOG.find((t) => normalize(t.name) === key);
}

/** Suggestions pour une saisie : d'abord ce qui commence par la saisie, puis ce qui la contient. */
export function searchTech(query: string, exclude: string[], limit = 6): TechEntry[] {
  const q = normalize(query);
  if (!q) return [];
  const taken = new Set(exclude.map(normalize));
  const pool = TECH_CATALOG.filter((t) => !taken.has(normalize(t.name)));
  const starts = pool.filter((t) => normalize(t.name).startsWith(q));
  const contains = pool.filter((t) => !normalize(t.name).startsWith(q) && normalize(t.name).includes(q));
  return [...starts, ...contains].slice(0, limit);
}
