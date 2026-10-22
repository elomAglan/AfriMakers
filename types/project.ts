// types/project.ts
export type ProjectCategory =
  | 'Fintech'
  | 'AgriTech'
  | 'HealthTech'
  | 'DevTools'
  | 'EdTech'
  | 'Énergie & Climat'
  | 'Communauté';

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

export interface FilterState {
  search: string;
  category: ProjectCategory | 'Toutes les catégories';
  country: string;
  technology: string;
  sortBy: 'recent' | 'popular' | 'az';
  viewMode: 'grid' | 'list';
}