"use client";

// components/public/projets/detail/ProjectVoteButton.tsx
import { useCallback, useEffect, useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import type { Project } from "@/types/project";
import { VoteBurst, useVoteBurst } from "@/components/public/vote-burst";
import { useAuth } from "@/components/auth/auth-provider";
import { AUTH_CHANGED_EVENT, tokenStore, votesApi, type ApiError } from "@/lib/api";

/** Le header affiche deux boutons (mobile / desktop) : cet événement les garde d'accord. */
const VOTE_CHANGED_EVENT = "afrimakers:vote-changed";
type VoteChange = { launchId: string; voted: boolean; count: number };

export default function ProjectVoteButton({
  project,
  launchId,
}: {
  project: Project;
  /** Lancement porteur des votes ; absent pour les projets de démonstration. */
  launchId?: string;
}) {
  const [voted, setVoted] = useState(false);
  const [count, setCount] = useState(project.votes);
  const [pending, setPending] = useState(false);
  const { burst, fire } = useVoteBurst();
  const { openAuth } = useAuth();

  const apply = useCallback(
    (next: VoteChange) => {
      setVoted(next.voted);
      setCount(next.count);
      window.dispatchEvent(new CustomEvent<VoteChange>(VOTE_CHANGED_EVENT, { detail: next }));
    },
    [],
  );

  // État initial : a-t-on déjà voté ? Relu à chaque connexion / déconnexion.
  useEffect(() => {
    if (!launchId) return;
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setVoted(false);
        return;
      }
      try {
        const { voted: v } = await votesApi.mine(token, launchId!);
        if (!cancelled) setVoted(v);
      } catch {
        // Sans réponse, on garde l'état « non voté » : le serveur tranchera au clic.
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, [launchId]);

  // Synchronisation avec l'autre instance du bouton.
  useEffect(() => {
    if (!launchId) return;
    function onChange(e: Event) {
      const d = (e as CustomEvent<VoteChange>).detail;
      if (d.launchId !== launchId) return;
      setVoted(d.voted);
      setCount(d.count);
    }
    window.addEventListener(VOTE_CHANGED_EVENT, onChange);
    return () => window.removeEventListener(VOTE_CHANGED_EVENT, onChange);
  }, [launchId]);

  async function toggle() {
    if (!launchId || pending) return;
    const token = tokenStore.get();
    if (!token) {
      openAuth("login");
      return;
    }

    const wasVoted = voted;
    const before = count;
    // Mise à jour optimiste, annulée si le serveur refuse.
    if (!wasVoted) fire();
    apply({ launchId, voted: !wasVoted, count: before + (wasVoted ? -1 : 1) });
    setPending(true);
    try {
      if (wasVoted) await votesApi.unvote(token, launchId);
      else await votesApi.vote(token, launchId);
    } catch (err) {
      const e = err as ApiError;
      if (!wasVoted && e.code === "already_voted") {
        // Déjà compté côté serveur : le total affiché l'incluait déjà.
        apply({ launchId, voted: true, count: before });
      } else if (wasVoted && e.status === 404) {
        // Plus de vote actif côté serveur : il n'était pas dans le total.
        apply({ launchId, voted: false, count: before });
      } else {
        apply({ launchId, voted: wasVoted, count: before });
        if (e.status === 401) {
          openAuth("login");
        } else if (e.code === "rate_limited") {
          toast.error("Trop de votes en peu de temps. Réessayez dans une minute.");
        } else {
          toast.error("Impossible d'enregistrer votre vote. Réessayez.");
        }
      }
    } finally {
      setPending(false);
    }
  }

  const disabled = !launchId;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-busy={pending}
      aria-pressed={voted}
      aria-label={voted ? `Retirer votre vote pour ${project.name}` : `Voter pour ${project.name}`}
      title={disabled ? "Votes indisponibles pour ce projet de démonstration" : undefined}
      className={`relative flex h-[72px] w-20 shrink-0 flex-col items-center justify-center gap-0.5 rounded-2xl border text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        voted
          ? "border-orange-500 bg-orange-50 text-orange-600"
          : "border-gray-200 text-gray-900 enabled:hover:border-orange-400 enabled:hover:text-orange-600"
      }`}
    >
      {pending ? <Loader2 size={20} className="animate-spin" /> : <ArrowUp size={20} />}
      <span className="tabular-nums">{count}</span>
      <span className="text-[10px] font-medium opacity-70">votes</span>
      <VoteBurst burst={burst} color="#f97316" />
    </button>
  );
}
