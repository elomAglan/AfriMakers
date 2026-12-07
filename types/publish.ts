// types/publish.ts

import type { ProjectCategory } from "@/types/project";

/* -------------------------------------------------------------------------- */
/*  Étapes du wizard (les 3 visibles dans la barre de progression)            */
/* -------------------------------------------------------------------------- */

export const PUBLISH_STEPS = [
  "Informations",
  "Fonctionnalités & Technos",
  "Équipe & Distribution",
] as const;

export type PublishStep = (typeof PUBLISH_STEPS)[number];

/** Le récapitulatif est l'étape finale, non listée dans la barre de progression */
export const TOTAL_STEPS = PUBLISH_STEPS.length + 1; // = 4

/* -------------------------------------------------------------------------- */
/*  Modèle de distribution / licence                                          */
/* -------------------------------------------------------------------------- */

export type PublishLicense =
  | "Open Source"          // ✅ ajouté
  | "Closed Source"
  | "Commercial"
  | "Freemium"
  | "Gratuit"
  | "Payant"
  | "Source disponible";

export const PUBLISH_LICENSES: PublishLicense[] = [
  "Open Source",
  "Closed Source",
  "Commercial",
  "Freemium",
  "Gratuit",
  "Payant",
  "Source disponible",
];

/* -------------------------------------------------------------------------- */
/*  Types annexes                                                             */
/* -------------------------------------------------------------------------- */

export type PublishFeature = {
  title: string;
  description: string;
};

export type PublishTech = {
  name: string;
  category: string;
};

export type PublishTeamMember = {
  name: string;
  role: string;
};

/* -------------------------------------------------------------------------- */
/*  Données du formulaire                                                     */
/* -------------------------------------------------------------------------- */

export type PublishFormData = {
  // Étape 1
  name: string;
  category: ProjectCategory | "";
  /** Catégorie saisie librement quand `category` vaut "Autre". */
  categoryOther: string;
  /** Code ISO à 2 lettres (ex. « SN »). */
  countryCode: string;
  website: string;
  docsUrl: string;
  description: string;

  // Étape 2
  features: PublishFeature[];
  techStack: PublishTech[];

  // Étape 3
  license: PublishLicense | "";
  github: string;
  team: PublishTeamMember[];
  isOpenSource: boolean;
};

/* -------------------------------------------------------------------------- */
/*  Valeurs initiales                                                         */
/* -------------------------------------------------------------------------- */

export const emptyPublishForm: PublishFormData = {
  name: "",
  category: "",
  categoryOther: "",
  countryCode: "",
  website: "",
  docsUrl: "",
  description: "",
  features: [],
  techStack: [],
  license: "",
  github: "",
  team: [],
  isOpenSource: false,
};