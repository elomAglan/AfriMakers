"use client";

import { Info, MapPin } from "lucide-react";
import { COUNTRIES } from "@/lib/data";
import type { ProfileFormData } from "@/types/profile";
import { TagInput } from "@/components/ui/tag-input";

type Props = {
  data: ProfileFormData;
  update: <K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => void;
};

export function InfoSection({ data, update }: Props) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <Info className="h-4 w-4 text-gray-400" />
        <h2 className="text-base font-bold text-gray-900">Informations générales</h2>
        <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
          Étape 1/2
        </span>
      </div>
      <p className="mb-5 text-xs text-gray-500">
        Vos coordonnées principales visibles par les membres.
      </p>

      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-gray-700">
              Nom complet
            </label>
            <input
              id="fullName"
              type="text"
              value={data.fullName}
              onChange={(e) => update("fullName", e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label htmlFor="handle" className="mb-1.5 block text-xs font-semibold text-gray-700">
              Nom d&apos;utilisateur
            </label>
            <div className="flex rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-500">
              <span className="select-none">@</span>
              <input
                id="handle"
                type="text"
                value={data.handle}
                onChange={(e) =>
                  update("handle", e.target.value.toLowerCase().replace(/\s/g, ""))
                }
                className="flex-1 bg-transparent outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-gray-700">
            Adresse e-mail de contact
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5">
            <span className="flex-1 text-sm text-gray-700">{data.email}</span>
            {data.isEmailVerified && (
              <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                ✓ Vérifié
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Utilisé pour les notifications de votes et messages.
          </p>
        </div>

        <div>
          <label htmlFor="headline" className="mb-1.5 block text-xs font-semibold text-gray-700">
            Métier ou spécialité principale
          </label>
          <input
            id="headline"
            type="text"
            value={data.headline}
            onChange={(e) => update("headline", e.target.value)}
            placeholder="ex. Développeur Full-Stack & Fondateur Tech"
            className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="country" className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-gray-700">
              <MapPin className="h-3 w-3" /> Pays
            </label>
            <select
              id="country"
              value={data.country}
              onChange={(e) => update("country", e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="">Sélectionnez</option>
              {COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.flag} {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="city" className="mb-1.5 block text-xs font-semibold text-gray-700">
              Ville / Hub
            </label>
            <input
              id="city"
              type="text"
              value={data.city}
              onChange={(e) => update("city", e.target.value)}
              placeholder="ex. Accra"
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="bio" className="text-xs font-semibold text-gray-700">
              Courte biographie
            </label>
            <span className="text-xs text-gray-400">{data.bio.length}/320</span>
          </div>
          <textarea
            id="bio"
            value={data.bio}
            onChange={(e) => update("bio", e.target.value.slice(0, 320))}
            rows={4}
            placeholder="Décrivez votre parcours, votre mission et ce qui vous anime."
            className="w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <p className="mt-1 text-xs text-gray-400">
            Partagez votre mission, ce qui vous anime et le type d&apos;opportunités recherchées.
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
            Compétences & stacks technologiques
          </label>
          <TagInput value={data.skills} onChange={(v) => update("skills", v)} max={10} />
        </div>
      </div>
    </section>
  );
}