// types/public-profile.ts
import type { Project, ProjectCategory } from "@/types/project";

export type PublicProfileStats = {
  projectsCount: number;
  supports: number;
  followers: number;
  following: number;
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
};