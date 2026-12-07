"use client";

// components/admin/editor-gate.tsx
// Réserve un écran à la rédaction (rôles admin / moderator). Le backend
// vérifie aussi le rôle sur chaque route : ce garde ne sert qu'à l'affichage.
import { useEffect, useState, type ReactNode } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { AUTH_CHANGED_EVENT, EDITOR_ROLES, authApi, tokenStore } from "@/lib/api";
import AuthTrigger from "@/components/auth/auth-trigger";

type Access = "loading" | "signed-out" | "forbidden" | "granted";

export function EditorGate({ children }: { children: (token: string) => ReactNode }) {
  const [access, setAccess] = useState<Access>("loading");
  const [token, setToken] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function check() {
      const t = tokenStore.get();
      if (!t) {
        if (!cancelled) setAccess("signed-out");
        return;
      }
      try {
        const me = await authApi.me(t);
        if (cancelled) return;
        // request() a pu renouveler le jeton : on relit la valeur à jour.
        setToken(tokenStore.get() ?? t);
        setAccess(EDITOR_ROLES.includes(me.role ?? "") ? "granted" : "forbidden");
      } catch {
        if (!cancelled) setAccess("signed-out");
      }
    }
    check();
    window.addEventListener(AUTH_CHANGED_EVENT, check);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, check);
    };
  }, []);

  if (access === "loading") {
    return (
      <div className="flex justify-center py-24 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Chargement" />
      </div>
    );
  }
  if (access !== "granted") {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-gray-300" />
        <h1 className="mt-3 text-lg font-bold text-gray-900">Espace réservé à la rédaction</h1>
        <p className="mt-2 text-sm text-gray-500">
          {access === "signed-out"
            ? "Connectez-vous avec un compte de la rédaction pour continuer."
            : "Votre compte n'a pas accès à la modération des actualités."}
        </p>
        {access === "signed-out" && (
          <AuthTrigger
            view="login"
            className="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Se connecter
          </AuthTrigger>
        )}
      </div>
    );
  }
  return <>{children(token)}</>;
}

/** Jeton courant (le renouvellement automatique peut l'avoir remplacé). */
export function currentToken(fallback: string) {
  return tokenStore.get() ?? fallback;
}
