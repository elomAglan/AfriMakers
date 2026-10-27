"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { PublishFormData } from "@/types/publish";
import { LicenseSelect } from "@/components/ui/license-select";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
      className={className} aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

type Props = {
  data: PublishFormData;
  update: <K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) => void;
  errorField?: string;
  stepError?: string;
};

export function Step3Team({ data, update, errorField, stepError }: Props) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");

  const isOpenSource = data.license === "Open Source";

  function addMember() {
    if (!name.trim() || !role.trim()) return;
    update("team", [...data.team, { name: name.trim(), role: role.trim() }]);
    setName("");
    setRole("");
  }

  function removeMember(index: number) {
    update("team", data.team.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Équipe & Distribution</h2>
        <p className="mt-1 text-sm text-gray-500">
          Qui a construit ce projet et comment il est distribué ?
        </p>
      </div>

      {/* Modèle de distribution */}
      <div>
        <label htmlFor="license" className="mb-1.5 block text-sm font-semibold text-gray-900">
          Modèle de distribution <span className="text-primary">*</span>
        </label>
        <LicenseSelect
          id="license"
          value={data.license}
          onChange={(v) => update("license", v)}
          hasError={errorField === "license"}
        />
        {errorField === "license" && stepError && (
          <p className="mt-1 text-xs text-red-600">{stepError}</p>
        )}
        <p className="mt-1 text-xs text-gray-400">
          💡 Open Source = code accessible publiquement. Freemium = gratuit avec options payantes.
        </p>
      </div>

      {/* GitHub — visible uniquement si licence = Open Source */}
      {isOpenSource && (
        <div>
          <label htmlFor="github" className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
            <GithubIcon className="h-4 w-4" />
            Lien GitHub <span className="text-primary">*</span>
          </label>
          <input
            id="github"
            type="url"
            value={data.github}
            onChange={(e) => update("github", e.target.value)}
            placeholder="https://github.com/utilisateur/projet"
            className={`w-full rounded-xl border px-4 py-3 text-sm outline-none focus:ring-2 ${
              errorField === "github"
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-gray-200 focus:border-primary focus:ring-primary/20"
            }`}
          />
          {errorField === "github" && stepError && (
            <p className="mt-1 text-xs text-red-600">{stepError}</p>
          )}
        </div>
      )}

      {/* Ajout membre */}
      <div>
        <h3 className="mb-2 text-sm font-bold text-gray-900">Membres de l'équipe</h3>
        <div className="space-y-2 rounded-xl border border-gray-100 bg-gray-50 p-4">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom — ex. Aminata Diallo"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Rôle — ex. Lead Developer"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <button
            type="button"
            onClick={addMember}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>

        {data.team.length > 0 && (
          <ul className="mt-3 space-y-2">
            {data.team.map((m, i) => (
              <li key={i} className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 bg-white p-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.role}</p>
                </div>
                <button type="button" onClick={() => removeMember(i)} aria-label="Supprimer"
                  className="text-gray-400 hover:text-red-500">
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {errorField === "team" && stepError && (
        <p className="text-xs text-red-600">{stepError}</p>
      )}
    </div>
  );
}