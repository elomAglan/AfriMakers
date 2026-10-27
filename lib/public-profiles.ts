import type { PublicProfile, PublicProjectCard } from "@/types/public-profile";

export const mockPublicProfile = {
  handle: "demo",
  fullName: "Demo User",
  bio: "Demo bio",
  stats: { projects: 0, votes: 0, followers: 0 },
  stack: [],
  socials: { website: "", github: "", linkedin: "", twitter: "" },
} as unknown as PublicProfile;

export const mockPublicProjects: PublicProjectCard[] = [];
