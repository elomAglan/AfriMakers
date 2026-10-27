"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Save } from "lucide-react";
import type { ProfileFormData } from "@/types/profile";
import { ProfileHeader } from "./ProfileHeader";
import { InfoSection } from "./sections/InfoSection";
import { LinksSection } from "./sections/LinksSection";

type Props = {
  initialData: ProfileFormData;
};

export function ProfileEditor({ initialData }: Props) {
  const [data, setData] = useState<ProfileFormData>(initialData);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function update<K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 800)); // ⚠️ API réelle
      setSaved(true);
    } finally {
      setSaving(false);
    }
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
            <Link
              href={`/createurs/${data.handle}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              Voir mon profil public
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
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

        {/* Header */}
        <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-6">
          <ProfileHeader data={data} />
        </div>

        {/* Layout 2 colonnes */}
        <div className="space-y-6">
          <InfoSection data={data} update={update} />
          <LinksSection data={data} update={update} />
        </div>

        {/* Barre flottante */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur lg:sticky lg:bottom-4 lg:mx-auto lg:mt-6 lg:max-w-3xl lg:rounded-2xl lg:border lg:shadow-lg">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs text-gray-500">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Vos modifications sont synchronisées en local.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setData(initialData)}
                className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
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