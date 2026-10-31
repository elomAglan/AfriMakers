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
import { WizardProgress } from "./WizardProgress";
import { Step1Basics } from "./steps/Step1Basics";
import { Step2Features } from "./steps/Step2Features";
import { Step3Team } from "./steps/Step3Team";
import { Step4Review } from "./steps/Step4Review";

export function PublishWizard() {
  const router = useRouter();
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

      // ✅ Utilise license === "Open Source" au lieu de isOpenSource
      if (data.license === "Open Source" && !data.github.trim())
        return {
          field: "github",
          message: "Le lien GitHub est obligatoire pour un projet Open Source.",
        };
      if (data.license === "Open Source" && !/^https?:\/\/.+\..+/.test(data.github))
        return {
          field: "github",
          message: "Le lien GitHub doit commencer par http:// ou https:// et être valide.",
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

    setSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const slug = data.name.toLowerCase().replace(/\s+/g, "-");
      setSuccess(true);
      setTimeout(() => router.push(`/projets/${slug}`), 1500);
    } catch {
      setStepError("Impossible de publier le projet. Réessayez.");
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

      {stepError && (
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