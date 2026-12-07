// types/project.ts

/* -------------------------------------------------------------------------- */
/*  Catégories                                                                */
/* -------------------------------------------------------------------------- */

export type ProjectCategory =
  | "Fintech"
  | "AgriTech"
  | "HealthTech"
  | "DevTools"
  | "EdTech"
  | "Énergie & Climat"
  | "Communauté"
  | "Autre";

/* -------------------------------------------------------------------------- */
/*  Projet (niveau liste / carte)                                             */
/* -------------------------------------------------------------------------- */

export interface Project {
  slug: string;
  name: string;
  description: string;
  badge?: string;
  category: ProjectCategory;
  tags: string[];
  creator: string;
  initials: string;
  city: string;
  country: string;
  votes: number;
  comments: number;
  color: string;
  featured: boolean;
  /** Lancement en cours : porte les votes et les commentaires. */
  launchId?: string;
  logoUrl?: string;
}

/* -------------------------------------------------------------------------- */
/*  Projet (niveau détail — contenu enrichi, facultatif)                      */
/* -------------------------------------------------------------------------- */

export interface ProjectFeature {
  title: string;
  description: string;
}

export interface ProjectTech {
  name: string;
  category: string;
  version?: string;
}

export interface ProjectTeamMember {
  name: string;
  role: string;
  initials: string;
  color: string;
}

export interface ProjectMilestone {
  date: string;
  title: string;
  description: string;
}

export interface ProjectStat {
  label: string;
  value: string;
}

export interface ProjectLinks {
  website?: string;
  github?: string;
  docs?: string;
  demo?: string;
}

export interface ProjectDetailData {
  /** Lancement en cours (projets publiés via l'API) : porte votes et commentaires. */
  launchId?: string;
  /** Modèle de distribution (Open Source, Freemium…). */
  license?: string;
  longDescription: string;
  features: ProjectFeature[];
  techStack: ProjectTech[];
  links: ProjectLinks;
  team: ProjectTeamMember[];
  milestones: ProjectMilestone[];
  stats: ProjectStat[];
}

export type ProjectDetail = Project & ProjectDetailData;

/* -------------------------------------------------------------------------- */
/*  Projet côté propriétaire (dashboard "Mes projets")                        */
/* -------------------------------------------------------------------------- */

export type ProjectStatus = "published" | "draft" | "archived";

export type MyProject = Project & {
  /** Identifiant API (suppression d'un brouillon). */
  id: string;
  status: ProjectStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
  /** Date du lancement en cours, si le projet est publié. */
  launchDate?: string;
};

/* -------------------------------------------------------------------------- */
/*  Filtres (page Explorer)                                                   */
/* -------------------------------------------------------------------------- */

export interface FilterState {
  search: string;
  category: ProjectCategory | "Toutes les catégories";
  country: string;
  technology: string;
  sortBy: "recent" | "popular" | "az";
  viewMode: "grid" | "list";
}