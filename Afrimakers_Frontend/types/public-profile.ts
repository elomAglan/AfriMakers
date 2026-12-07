// types/public-profile.ts
import type { Project } from "@/types/project";

export type PublicProfileStats = {
  projectsCount: number;
  /** Votes reçus sur l'ensemble des projets publiés. */
  supports: number;
  /** Commentaires reçus sur l'ensemble des projets publiés. */
  comments: number;
};

export type PublicProfileStack = {
  label: string;
  value: string;
};

export type PublicProfileSocials = {
  website?: string;
  github?: string;
  linkedin?: string;
  twitter?: string;
};

export type PublicProfile = {
  handle: string;
  fullName: string;
  headline: string;
  bio: string;
  avatarUrl?: string;
  city: string;
  country: string;
  countryFlag: string;
  joinedAt: string; // ISO
  isVerified: boolean;
  makerRank?: number;
  stats: PublicProfileStats;
  stack: PublicProfileStack[];
  socials: PublicProfileSocials;
};

export type PublicProjectCard = Project & {
  coverImageUrl?: string;
  coverCaption?: string;
  subtitle?: string;
  status?: "live" | "closed" | "draft";
  /** Date de lancement (ou de création), pour le tri « Récents ». */
  launchedAt?: string;
};