"use client";

// lib/use-launch-votes.ts — votes d'une liste de projets (accueil) : un seul
// appel pour savoir où l'utilisateur a voté, puis vote / retrait optimistes.
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/components/auth/auth-provider";
import { AUTH_CHANGED_EVENT, catalogApi, tokenStore, votesApi, type ApiError } from "@/lib/api";
import type { Project } from "@/types/project";

export function useLaunchVotes(projects: Project[]) {
  const { openAuth } = useAuth();
  const [voted, setVoted] = useState<Set<string>>(new Set());
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [pending, setPending] = useState<Set<string>>(new Set());

  const launchKey = projects
    .map((p) => p.launchId)
    .filter(Boolean)
    .join(",");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      const ids = launchKey ? launchKey.split(",") : [];
      if (!token || ids.length === 0) {
        if (!cancelled) setVoted(new Set());
        return;
      }
      try {
        const res = await catalogApi.myVotes(token, ids);
        if (!cancelled) setVoted(new Set(res.voted));
      } catch {
        // Sans réponse, les boutons restent « non voté » ; le serveur tranche au clic.
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, [launchKey]);

  const isVoted = useCallback((p: Project) => !!p.launchId && voted.has(p.launchId), [voted]);
  const votesOf = useCallback((p: Project) => counts[p.slug] ?? p.votes, [counts]);

  async function toggle(p: Project) {
    const id = p.launchId;
    if (!id || pending.has(id)) return;
    const token = tokenStore.get();
    if (!token) {
      openAuth("login");
      return;
    }
    const was = voted.has(id);
    const before = counts[p.slug] ?? p.votes;
    const apply = (on: boolean, count: number) => {
      setVoted((s) => {
        const n = new Set(s);
        if (on) n.add(id);
        else n.delete(id);
        return n;
      });
      setCounts((c) => ({ ...c, [p.slug]: count }));
    };

    apply(!was, before + (was ? -1 : 1));
    setPending((s) => new Set(s).add(id));
    try {
      if (was) await votesApi.unvote(token, id);
      else await votesApi.vote(token, id);
    } catch (err) {
      const e = err as ApiError;
      if (!was && e.code === "already_voted") apply(true, before);
      else if (was && e.status === 404) apply(false, before);
      else {
        apply(was, before);
        if (e.status === 401) openAuth("login");
        else if (e.code === "rate_limited") toast.error("Trop de votes en peu de temps. Réessayez dans une minute.");
        else toast.error("Impossible d'enregistrer votre vote. Réessayez.");
      }
    } finally {
      setPending((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }
  }

  return { isVoted, votesOf, toggle };
}

export type LaunchVotes = ReturnType<typeof useLaunchVotes>;
