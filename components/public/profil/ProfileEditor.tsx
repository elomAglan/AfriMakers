"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { ExternalLink, Save } from "lucide-react";
import type { ProfileFormData } from "@/types/profile";
import { ProfileHeader } from "./ProfileHeader";
import { authApi, tokenStore } from "@/lib/api";
import { toast } from "react-hot-toast";
import {
  countryNameToCode,
  getSaveErrorMessage,
  isValidHandle,
  sanitizeHandle,
} from "@/lib/profile-helpers";
import { InfoSection } from "./sections/InfoSection";
import { LinksSection } from "./sections/LinksSection";

type Props = {
  initialData: ProfileFormData;
};

export function ProfileEditor({ initialData }: Props) {
  const [data, setData] = useState<ProfileFormData>(initialData);
  // Dernier état connu côté serveur : sert à ne renvoyer que ce qui a changé
  // et de cible pour le bouton « Annuler ».
  const [baseline, setBaseline] = useState<ProfileFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handlePictureUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const token = tokenStore.get();
    if (!token) return;
    try {
      const { url } = await authApi.upload(token, file);
      await authApi.setAvatar(token, url);
      setData((d) => ({ ...d, avatarUrl: url }));
      toast.success("Photo mise à jour");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      const fr =
        msg.includes("2MB") ? "Fichier trop lourd (max 2 Mo)" :
        msg.includes("JPG, PNG, or GIF") ? "Format non supporté (JPG, PNG ou GIF)" :
        "Échec de l'upload";
      toast.error(fr);
    }
  }
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
    setError(null);
  }

  async function handleSave() {
    if (saving) return;
    setSaving(true);
    setError(null);

    try {
      const token = tokenStore.get();
      if (!token) throw new Error("not_authenticated");

      // --- Validation locale avant tout appel réseau ---
      const handle = sanitizeHandle(data.handle);
      if (!isValidHandle(handle)) throw new Error("invalid_handle");

      const handleChanged = handle !== sanitizeHandle(baseline.handle);
      const countryChanged = !!data.country && data.country !== baseline.country;

      const countryCode = countryChanged ? await countryNameToCode(data.country) : null;
      if (countryChanged && !countryCode) throw new Error("unknown_country");

      // --- 1. Handle (peut échouer : déjà pris) ---
      if (handleChanged) {
        await authApi.setHandle(token, handle);
        setBaseline((b) => ({ ...b, handle }));
        setData((d) => ({ ...d, handle }));
      }

      // --- 2. Pays (code ISO) ---
      if (countryChanged && countryCode) {
        await authApi.setCountry(token, countryCode);
        setBaseline((b) => ({ ...b, country: data.country }));
      }

      // --- 3. Reste du profil ---
      await authApi.updateProfile(token, {
        headline: data.headline,
        bio: data.bio,
        city: data.city,
        skills: data.skills,
        website: data.website,
        github: data.github,
        linkedin: data.linkedin,
        twitter: data.twitter,
      });

      setBaseline({ ...data, handle });
      setSaved(true);
      toast.success("Profil enregistré");
    } catch (e) {
      setError(getSaveErrorMessage(e));
      setSaved(false);
      toast.error(getSaveErrorMessage(e));
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setData(baseline);
    setSaved(false);
    setError(null);
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8">
        {/* En-tête page */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-orange-500">Mon profil</p>
            <p className="mt-1 text-sm text-gray-500">
              Présentez-vous à l&apos;écosystème tech et aux pionniers de la communauté AfriMakers.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Enregistrement..." : saved ? "Enregistré !" : "Enregistrer"}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Header */}
        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePictureUpload} />

        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6">
          <ProfileHeader data={data} onEditPicture={() => fileInputRef.current?.click()} />
        </div>

        {/* Sections */}
        <div className="space-y-6">
          <InfoSection data={data} update={update} />
          <LinksSection data={data} update={update} />
        </div>

        {/* Barre flottante */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur lg:sticky lg:bottom-4 lg:mx-auto lg:mt-6 lg:max-w-3xl lg:rounded-2xl lg:border lg:shadow-lg">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  error ? "bg-red-500" : saved ? "bg-green-500" : "bg-amber-400"
                }`}
              />
              {error
                ? "Échec de l'enregistrement."
                : saved
                  ? "Modifications enregistrées."
                  : "Modifications non enregistrées."}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
              >
                <Save className="h-3 w-3" />
                {saving ? "Enregistrement..." : "Enregistrer les modifications"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}