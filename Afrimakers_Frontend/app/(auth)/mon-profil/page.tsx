"use client";

import { useEffect, useState } from "react";
import { ProfileEditor } from "@/components/public/profil/ProfileEditor";
import { emptyProfileForm } from "@/types/profile";
import { authApi, tokenStore } from "@/lib/api";
import { countryCodeToName } from "@/lib/profile-helpers";
import type { ProfileFormData } from "@/types/profile";

function blankProfile(): ProfileFormData {
  return { ...emptyProfileForm };
}

export default function MonProfilPage() {
  const [data, setData] = useState<ProfileFormData | null>(null);
  const [userId, setUserId] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const token = tokenStore.get();
      if (!token) {
        setError("Vous devez être connecté pour voir votre profil.");
        return;
      }
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const r: any = await authApi.me(token);
        const country = await countryCodeToName(r.country ?? "");
        if (cancelled) return;

        setUserId(String(r.user_id ?? r.email ?? ""));
        setData({
          ...blankProfile(),
          handle: r.handle ?? "",
          email: r.email ?? "",
          country,
          headline: r.headline ?? "",
          bio: r.bio ?? "",
          city: r.city ?? "",
          skills: r.skills ?? [],
          website: r.website ?? "",
          github: r.github ?? "",
          linkedin: r.linkedin ?? "",
          avatarUrl: r.avatar_url ?? undefined,
          twitter: r.twitter ?? "",
        });
      } catch (e) {
        console.error("profile load failed", e);
        if (!cancelled) setError("Impossible de charger votre profil.");
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) return <p className="p-8 text-sm text-red-600">{error}</p>;
  if (!data) return <p className="p-8 text-sm text-gray-500">Chargement du profil...</p>;

  // key = user_id (et non handle, qui peut être vide) : l'éditeur est remonté à chaque changement de compte.
  return <ProfileEditor key={userId} initialData={data} />;
}