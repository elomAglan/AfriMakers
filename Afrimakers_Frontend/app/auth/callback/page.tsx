"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi, tokenStore } from "@/lib/api";

export default function AuthCallbackPage() {
  const router = useRouter();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const access = params.get("access_token");
    const refresh = params.get("refresh_token");
    const needsHandle = params.get("needs_handle");
    // Les jetons ne doivent pas rester dans la barre d'adresse ni l'historique.
    window.history.replaceState(null, "", "/auth/callback");

    if (!access) {
      router.replace("/");
      return;
    }
    tokenStore.set(access);
    if (refresh) tokenStore.setRefresh(refresh);
    authApi
      .me(access)
      .then((r) => {
        const h = r.handle || r.email?.charAt(0);
        if (h) tokenStore.setInitial(h.charAt(0).toUpperCase());
      })
      .catch(() => {});
    router.replace(needsHandle === "1" ? "/completer-profil" : "/");
  }, [router]);
  return <p className="p-6 text-center">Connexion en cours…</p>;
}
