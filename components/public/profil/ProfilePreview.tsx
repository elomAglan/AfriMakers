"use client";

import type { ProfileFormData } from "@/types/profile";

export function ProfilePreview({ data }: { data: ProfileFormData }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6">
      <h3 className="text-sm font-semibold text-gray-900">Aperçu du profil</h3>
    </div>
  );
}

