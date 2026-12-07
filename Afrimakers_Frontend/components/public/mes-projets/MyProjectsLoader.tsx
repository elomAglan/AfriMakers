"use client";

// components/public/mes-projets/MyProjectsLoader.tsx — charge « Mes projets »
// depuis l'API pour l'utilisateur connecté.
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { AUTH_CHANGED_EVENT, catalogApi, tokenStore, type ApiProductCard } from "@/lib/api";
import { cardToProject } from "@/lib/projects";
import type { MyProject } from "@/types/project";
import AuthTrigger from "@/components/auth/auth-trigger";
import { MyProjectsDashboard } from "./MyProjectsDashboard";

function toMyProject(c: ApiProductCard): MyProject {
  return {
    ...cardToProject(c),
    id: c.id,
    // L'API distingue draft / pending / scheduled / live… : seul « live » est public.
    status: c.status === "live" ? "published" : "draft",
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    launchDate: c.launchDate,
  };
}

export function MyProjectsLoader() {
  const [state, setState] = useState<"loading" | "signed-out" | "error" | "ready">("loading");
  const [projects, setProjects] = useState<MyProject[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setState("signed-out");
        return;
      }
      try {
        const res = await catalogApi.mine(token);
        if (cancelled) return;
        setProjects(res.items.map(toMyProject));
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, []);

  if (state === "loading") {
    return (
      <div className="flex justify-center py-24 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Chargement" />
      </div>
    );
  }
  if (state === "signed-out") {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <p className="text-sm text-gray-600">Connectez-vous pour retrouver vos projets.</p>
        <AuthTrigger
          view="login"
          className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Se connecter
        </AuthTrigger>
      </div>
    );
  }
  if (state === "error") {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center text-sm text-red-700">
        Impossible de charger vos projets. Réessayez dans un instant.
      </div>
    );
  }
  // key : remonte le tableau de bord si la liste est rechargée (changement de compte).
  return <MyProjectsDashboard key={projects.map((p) => p.id).join(",")} projects={projects} />;
}
