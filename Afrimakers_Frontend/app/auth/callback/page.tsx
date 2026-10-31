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
    if (access) tokenStore.set(access);
    if (refresh) tokenStore.setRefresh(refresh);
    authApi.me(access ?? "").then((r) => {
      const h = (r as any).handle || (r as any).email?.charAt(0)?.toUpperCase();
      if (h) tokenStore.setInitial(h.charAt(0).toUpperCase());
    }).catch(() => {});
    if (needsHandle === "1") {
      router.replace("/completer-profil");
    } else {
      router.replace("/");
    }
  }, [router]);
  return <p className="p-6 text-center">Connexion en cours…</p>;
}
