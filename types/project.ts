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
  | "Communauté";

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
  status: ProjectStatus;
  views: number;
  createdAt: string; // ISO
  updatedAt: string; // ISO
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