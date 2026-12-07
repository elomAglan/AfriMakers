// types/creator.ts
export type CreatorRole =
  | 'Développeur'
  | 'Designer'
  | 'Ingénieur'
  | 'Fondateur'
  | 'Mentor'
  | 'Autre';

export interface Creator {
  id: string;
  name: string;
  role: string;                 // Ex: "Développeuse Backend & Systems Financiers"
  location: string;             // Ex: "Dakar, Sénégal"
  countryFlag: string;          // Ex: "🇸🇳"
  avatarUrl?: string;           // URL de l'image (ou undefined → initiales)
  bio: string;                  // Description courte
  skills: string[];             // Tags technos
  projectCount: number;         // Nombre de projets
  linkedProject: {
    name: string;               // Ex: "WavePay Core"
    href: string;
  };
  profileHref: string;          // Ex: "/createurs/aminata-diallo"
  handle?: string;              // Ex: "aminata" (affiché en @aminata)
}

export interface CreatorFilterState {
  search: string;
  country: string;
  role: CreatorRole | 'Tous les rôles';
  sortBy: 'recent' | 'projects' | 'az';
}