"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { PublishFormData } from "@/types/publish";

type Props = {
  data: PublishFormData;
  update: <K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) => void;
  errorField?: string;
  stepError?: string;
};

export function Step2Features({ data, update, errorField, stepError }: Props) {
  const [featureTitle, setFeatureTitle] = useState("");
  const [featureDesc, setFeatureDesc] = useState("");
  const [techName, setTechName] = useState("");
  const [techCategory, setTechCategory] = useState("");

  function addFeature() {
    if (!featureTitle.trim() || !featureDesc.trim()) return;
    update("features", [
      ...data.features,
      { title: featureTitle.trim(), description: featureDesc.trim() },
    ]);
    setFeatureTitle("");
    setFeatureDesc("");
  }

  function removeFeature(index: number) {
    update("features", data.features.filter((_, i) => i !== index));
  }

  function addTech() {
    if (!techName.trim()) return;
    update("techStack", [
      ...data.techStack,
      { name: techName.trim(), category: techCategory.trim() || "Autre" },
    ]);
    setTechName("");
    setTechCategory("");
  }

  function removeTech(index: number) {
    update("techStack", data.techStack.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Fonctionnalités clés</h2>
        <p className="mt-1 text-sm text-gray-500">
          Qu'est-ce que votre projet apporte de concret ?
        </p>
      </div>

      {/* Ajout feature */}
      <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
        <input
          type="text"
          value={featureTitle}
          onChange={(e) => setFeatureTitle(e.target.value)}
          placeholder="Mettez la fonctionnalité en avant (ex: Recherche de médecins)"
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <textarea
          value={featureDesc}
          onChange={(e) => setFeatureDesc(e.target.value)}
          placeholder="Décrivez la fonctionnalité en quelques mots."
          rows={2}
          className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
        />
        <p className="text-xs text-gray-400">
          💡 Astuce : décrivez ce que votre utilisateur peut faire, pas la technologie derrière.
        </p>
        <button
          type="button"
          onClick={addFeature}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-3.5 w-3.5" /> Ajouter
        </button>
      </div>

      {/* Liste features */}
      {data.features.length > 0 && (
        <ul className="space-y-2">
          {data.features.map((f, i) => (
            <li
              key={i}
              className="flex items-start justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3"
            >
              <div>
                <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                <p className="text-xs text-gray-500">{f.description}</p>
              </div>
              <button
                type="button"
                onClick={() => removeFeature(i)}
                aria-label="Supprimer"
                className="text-gray-400 hover:text-red-500"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Technos */}
      {errorField === "features" && stepError && (
        <p className="text-xs text-red-600">{stepError}</p>
      )}
      <div>
        <h3 className="mb-2 text-sm font-bold text-gray-900">Technologies utilisées</h3>
        <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={techName}
              onChange={(e) => setTechName(e.target.value)}
              placeholder="Nom — React, Flutter, Python"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <input
              type="text"
              value={techCategory}
              onChange={(e) => setTechCategory(e.target.value)}
              placeholder="Rôle — Frontend, Mobile, Backend"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <p className="text-xs text-gray-400">
            💡 Ajoutez les outils que vous utilisez vraiment, même les plus simples (Firebase, Notion…).
          </p>
          <button
            type="button"
            onClick={addTech}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>

        {data.techStack.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {data.techStack.map((t, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700"
              >
                {t.name}
                {t.category && <span className="text-gray-400">· {t.category}</span>}
                <button
                  type="button"
                  onClick={() => removeTech(i)}
                  aria-label="Supprimer"
                  className="ml-1 text-gray-400 hover:text-red-500"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
      {errorField === "techStack" && stepError && (
        <p className="text-xs text-red-600">{stepError}</p>
      )}
    </div>
  );
}