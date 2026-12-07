"use client";

import { useEffect, useState } from "react";
import type { PublishFormData } from "@/types/publish";
import { CategorySelect } from "@/components/ui/category-select";
import { CountrySelect } from "@/components/ui/country-select";
import { countryByCode } from "@/lib/african-countries";
import { authApi, tokenStore } from "@/lib/api";

type Props = {
  data: PublishFormData;
  update: <K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) => void;
  errorField?: string;
  stepError?: string;
};

export function Step1Basics({ data, update, errorField, stepError }: Props) {
  // Pays du profil : pré-rempli si le champ est vide, et proposé en tête de liste.
  const [profileCountry, setProfileCountry] = useState<string>("");
  const countryEmpty = !data.countryCode;
  useEffect(() => {
    const token = tokenStore.get();
    if (!token) return;
    let cancelled = false;
    authApi
      .me(token)
      .then((me) => {
        const code = (me as { country?: string }).country;
        if (cancelled || !code || !countryByCode(code)) return;
        setProfileCountry(code.toUpperCase());
        if (countryEmpty) update("countryCode", code.toUpperCase());
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, au montage
  }, []);

  useEffect(() => {
    if (errorField) {
      const el = document.getElementById(errorField);
      if (el) el.focus();
    }
  }, [errorField]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Informations générales</h2>
        <p className="mt-1 text-sm text-gray-500">
          Présentez votre projet en quelques mots.
        </p>
      </div>

      {/* Nom */}
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Nom du projet <span className="text-primary">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={data.name}
          onChange={(e) => update("name", e.target.value)}
          placeholder="WavePay Core"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {errorField === "name" && stepError && (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        )}
      </div>

      {/* Catégorie — composant moderne */}
      <div>
        <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Catégorie <span className="text-primary">*</span>
        </label>
        <CategorySelect
          id="category"
          value={data.category}
          onChange={(v) => update("category", v)}
          hasError={errorField === "category"}
        />
        {errorField === "category" && stepError && (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        )}

        {/* Catégorie libre si aucune ne convient */}
        {data.category === "Autre" && (
          <div className="mt-3">
            <label htmlFor="categoryOther" className="mb-1.5 block text-sm font-medium text-gray-700">
              Précisez la catégorie <span className="text-primary">*</span>
            </label>
            <input
              id="categoryOther"
              type="text"
              maxLength={40}
              value={data.categoryOther ?? ""}
              onChange={(e) => update("categoryOther", e.target.value)}
              placeholder="Ex. : Logistique, E-commerce, Médias…"
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 ${
                errorField === "categoryOther"
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                  : "border-gray-200 focus:border-primary focus:ring-primary/20"
              }`}
            />
            {errorField === "categoryOther" && stepError && (
              <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
            )}
          </div>
        )}
      </div>

      {/* Pays */}
      <div>
        <label htmlFor="countryCode" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Pays du projet <span className="text-primary">*</span>
        </label>
        <CountrySelect
          id="countryCode"
          value={data.countryCode}
          onChange={(code) => update("countryCode", code)}
          hasError={errorField === "countryCode"}
          suggested={profileCountry ? [profileCountry] : []}
        />
        {errorField === "countryCode" && stepError ? (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        ) : (
          <p className="mt-1 text-xs text-gray-400">
            Là où l&apos;équipe est basée. Tapez les premières lettres pour aller plus vite.
          </p>
        )}
      </div>

      {/* Site web */}
      <div>
        <label htmlFor="website" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Lien du site <span className="font-normal text-gray-400">(facultatif)</span>
        </label>
        <input
          id="website"
          type="url"
          value={data.website}
          onChange={(e) => update("website", e.target.value)}
          placeholder="https://monprojet.africa"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {errorField === "website" && stepError && (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        )}
      </div>

      {/* Lien de documentation */}
      <div>
        <label htmlFor="docsUrl" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Lien de la documentation <span className="font-normal text-gray-400">(facultatif)</span>
        </label>
        <input
          id="docsUrl"
          type="url"
          value={data.docsUrl}
          onChange={(e) => update("docsUrl", e.target.value)}
          placeholder="https://docs.monprojet.africa"
          className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {errorField === "docsUrl" && stepError && (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Description <span className="text-primary">*</span>
        </label>
        <textarea
          id="description"
          value={data.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Décrivez votre projet, son objectif et ce qui le rend unique (min. 30 caractères)."
          rows={5}
          className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        {errorField === "description" && stepError && (
          <p role="alert" className="mt-1 text-xs text-red-600">{stepError}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">{data.description.length} caractères</p>
      </div>
    </div>
  );
}