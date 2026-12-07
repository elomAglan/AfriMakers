"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import {
  emptyPublishForm,
  PUBLISH_STEPS,
  TOTAL_STEPS,
  type PublishFormData,
} from "@/types/publish";
import { projectsApi, tokenStore, type ApiError, type CreateProjectBody } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { WizardProgress } from "./WizardProgress";
import { Step1Basics } from "./steps/Step1Basics";
import { Step2Features } from "./steps/Step2Features";
import { Step3Team } from "./steps/Step3Team";
import { Step4Review } from "./steps/Step4Review";

/** « Écosystème Numérique » -> « ecosysteme-numerique » */
function slugify(text: string) {
  return (
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "projet"
  );
}

function toCreateBody(data: PublishFormData, slug: string): CreateProjectBody {
  const description = data.description.trim();
  return {
    slug,
    name: data.name.trim(),
    // Phrase courte pour les cartes et l'en-tête ; le texte complet va dans description_md.
    tagline: description.length > 140 ? `${description.slice(0, 137).trimEnd()}…` : description,
    description_md: description,
    website_url: data.website.trim() || undefined,
    docs_url: data.docsUrl.trim() || undefined,
    github_url: data.github.trim() || undefined,
    is_open_source: data.license === "Open Source",
    category: data.category === "Autre" ? data.categoryOther.trim() || "Autre" : data.category,
    country_code: data.countryCode,
    license: data.license,
    // Publication libre et immédiate (charte AfriMakers) : en ligne tout de suite.
    publish_now: true,
    features: data.features,
    tech_stack: data.techStack,
    team_members: data.team,
  };
}

export function PublishWizard() {
  const router = useRouter();
  const { openAuth } = useAuth();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<PublishFormData>(emptyPublishForm);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [success, setSuccess] = useState(false);

  function update<K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    setStepError("");
    setErrorField("");
  }

  function validateStep(): { field: string; message: string } | null {
    if (step === 0) {
      if (!data.name.trim())
        return { field: "name", message: "Le nom du projet est obligatoire." };
      if (!data.category)
        return { field: "category", message: "Choisissez une catégorie." };
      if (data.category === "Autre" && !data.categoryOther?.trim())
        return { field: "categoryOther", message: "Précisez la catégorie de votre projet." };
      if (!data.countryCode)
        return { field: "countryCode", message: "Choisissez le pays du projet." };
      if (!data.description.trim())
        return { field: "description", message: "La description est obligatoire." };
      if (data.description.trim().length < 30)
        return {
          field: "description",
          message: "La description doit contenir au moins 30 caractères.",
        };
      if (data.website && !/^https?:\/\/.+\..+/.test(data.website))
        return {
          field: "website",
          message: "Le lien du site doit commencer par http:// ou https:// et être valide.",
        };
      if (data.docsUrl.trim() && !/^https?:\/\/.+\..+/.test(data.docsUrl.trim()))
        return {
          field: "docsUrl",
          message: "Le lien de la documentation doit commencer par http:// ou https:// et être valide.",
        };
    }
    if (step === 1) {
      if (data.features.length === 0)
        return { field: "features", message: "Ajoutez au moins une fonctionnalité clé." };
      if (data.techStack.length === 0)
        return { field: "techStack", message: "Ajoutez au moins une technologie." };
    }
    if (step === 2) {
      if (!data.license)
        return { field: "license", message: "Choisissez un modèle de distribution." };
      if (data.team.length === 0)
        return { field: "team", message: "Ajoutez au moins un membre d'équipe." };

      if (data.license === "Open Source" && !data.github.trim())
        return {
          field: "github",
          message: "Le lien du dépôt est obligatoire pour un projet Open Source.",
        };
      // Facultatif pour les autres modèles, mais vérifié dès qu'il est rempli.
      if (data.github.trim() && !/^https?:\/\/.+\..+/.test(data.github.trim()))
        return {
          field: "github",
          message: "Le lien du dépôt doit commencer par http:// ou https:// et être valide.",
        };
    }
    return null;
  }

  function next() {
    const error = validateStep();
    if (error) {
      setStepError(error.message);
      setErrorField(error.field);
      return;
    }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function prev() {
    setStepError("");
    setErrorField("");
    setStep((s) => Math.max(s - 1, 0));
  }

  function goToStep(target: number) {
    setStepError("");
    setErrorField("");
    setStep(target);
  }

  async function submit() {
    const error = validateStep();
    if (error) {
      setStepError(error.message);
      setErrorField(error.field);
      return;
    }

    const token = tokenStore.get();
    if (!token) {
      setStepError("Connectez-vous pour publier votre projet. Vos informations sont conservées.");
      openAuth("login");
      return;
    }

    setSubmitting(true);
    setStepError("");
    const base = slugify(data.name);
    try {
      // Si l'adresse est déjà prise, on ajoute un suffixe court.
      let created: { Slug: string } | null = null;
      for (let attempt = 0; attempt < 3 && !created; attempt++) {
        const slug = attempt === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
        try {
          created = await projectsApi.create(token, toCreateBody(data, slug));
        } catch (err) {
          if ((err as ApiError).code !== "slug_taken") throw err;
        }
      }
      if (!created) throw new Error("slug_taken");

      setSuccess(true);
      setTimeout(() => router.push(`/projets/${created.Slug}`), 1200);
    } catch (err) {
      const e = err as ApiError;
      if (e.status === 401) {
        setStepError("Votre session a expiré. Reconnectez-vous puis publiez à nouveau.");
        openAuth("login");
      } else if (e.code === "invalid_url") {
        setStepError("Un des liens du projet n'est pas valide : utilisez des adresses web complètes (https://…).");
      } else {
        setStepError("Impossible de publier le projet. Réessayez dans un instant.");
      }
      setSubmitting(false);
    }
  }

  const isLast = step === TOTAL_STEPS - 1; // 3 = récapitulatif
  const isReview = step === TOTAL_STEPS - 1;
  const progressIndex = step >= PUBLISH_STEPS.length ? PUBLISH_STEPS.length : step;

  return (
    <div className="mx-auto max-w-3xl">
      {/* Barre de progression : 3 étapes uniquement */}
      <WizardProgress current={progressIndex} steps={[...PUBLISH_STEPS]} />

      {success && (
        <div
          className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSuccess(false)}
        >
          <div className="mx-4 max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600">
              <Check className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-gray-900">Projet publié avec succès !</h2>
            <p className="mt-2 text-sm text-gray-500">Redirection vers la page du projet...</p>
          </div>
        </div>
      )}

      {/* Les erreurs de champ s'affichent sous le champ concerné ; le bandeau
          ne sert qu'aux erreurs générales (session, publication). */}
      {stepError && !errorField && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {stepError}
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 bg-white p-6 lg:p-8">
        {step === 0 && (
          <Step1Basics
            data={data}
            update={update}
            errorField={errorField}
            stepError={stepError}
          />
        )}
        {step === 1 && (
          <Step2Features
            data={data}
            update={update}
            errorField={errorField}
            stepError={stepError}
          />
        )}
        {step === 2 && (
          <Step3Team
            data={data}
            update={update}
            errorField={errorField}
            stepError={stepError}
          />
        )}
        {step === 3 && <Step4Review data={data} goToStep={goToStep} />}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          onClick={prev}
          disabled={step === 0 || submitting}
          className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" />
          {isReview ? "Modifier" : "Précédent"}
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Publication...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" />
                Publier le projet
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            {step === PUBLISH_STEPS.length - 1 ? "Vérifier" : "Suivant"}
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}