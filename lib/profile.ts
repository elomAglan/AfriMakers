// lib/profile.ts
import type { ProfileFormData } from "@/types/profile";

export const mockProfile: ProfileFormData = {
  fullName: "Kwame Mensah",
  publicName: "Kwame Mensah",
  handle: "kwame.dev",
  email: "kwame.mensah@techdev.africa",
  isEmailVerified: true,
  headline: "Développeur Full-Stack & Fondateur Tech",
  country: "Ghana",
  city: "Accra",
  bio:
    "Bâtisseur d'outils numériques résilients pour l'Afrique de l'Ouest. Passionné par les architectures hors-ligne, les micro-paiements USSD et les solutions ouvertes pour l'agriculture locale. En mission pour connecter le prochain milliard de créateurs.",
  skills: ["Python", "Next.js", "USSD Protocol", "GraphQL", "PostgreSQL", "Docker"],
  website: "https://kwame.dev",
  github: "https://github.com/kwamemensah",
  linkedin: "https://linkedin.com/in/kwamemensah",
  twitter: "https://x.com/kwamedev",
};