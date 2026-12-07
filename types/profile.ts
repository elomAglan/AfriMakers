// types/profile.ts

export type ProfileFormData = {
  avatarUrl?: string;
  // Identité
  fullName: string;
  publicName: string;
  handle: string;
  email: string;
  isEmailVerified: boolean;

  // Infos pro
  headline: string;
  country: string;
  city: string;
  bio: string;
  skills: string[];

  // Liens
  website: string;
  github: string;
  linkedin: string;
  twitter: string;
};

export const emptyProfileForm: ProfileFormData = {
  avatarUrl: "",
  fullName: "",
  publicName: "",
  handle: "",
  email: "",
  isEmailVerified: false,
  headline: "",
  country: "",
  city: "",
  bio: "",
  skills: [],
  website: "",
  github: "",
  linkedin: "",
  twitter: "",
};