"use client";

// components/public/projets/detail/ProjectComments.tsx
// Commentaires réels du lancement en cours (GET/POST /v1/launches/{id}/comments).
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MessageCircle, Send } from "lucide-react";
import { type ProjectDetail } from "@/lib/data";
import { commentsApi, tokenStore, type ApiComment, type ApiError } from "@/lib/api";
import AuthTrigger from "@/components/auth/auth-trigger";

const COLORS = [
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
];

function colorFor(key: string) {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}

function initialsOf(name: string) {
  return (
    name
      .split(/[\s_-]+/)
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  );
}

const rtf = new Intl.RelativeTimeFormat("fr", { numeric: "auto" });

/** « il y a 5 minutes », « hier »… */
function timeAgo(iso: string) {
  const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000],
    ["month", 2592000],
    ["week", 604800],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "à l'instant";
}

export function ProjectComments({ project }: { project: ProjectDetail }) {
  const launchId = project.launchId;

  // Projets de démonstration (données statiques) : pas de lancement, pas de fil.
  if (!launchId) {
    return (
      <EmptyState>Les commentaires s&apos;ouvriront quand ce projet sera publié sur AfriMakers.</EmptyState>
    );
  }
  return <CommentThread launchId={launchId} />;
}

function CommentThread({ launchId }: { launchId: string }) {
  const router = useRouter();
  const [comments, setComments] = useState<ApiComment[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [authed, setAuthed] = useState(false);

  const load = useCallback(async () => {
    try {
      setComments(await commentsApi.list(launchId));
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, [launchId]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      // Lu après le montage : localStorage n'existe pas côté serveur.
      if (!cancelled) setAuthed(!!tokenStore.get());
      await load();
    }
    init();
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    const token = tokenStore.get();
    if (!body || sending || !token) return;
    setSending(true);
    setSendError("");
    try {
      await commentsApi.create(token, launchId, body);
      setDraft("");
      await load();
      // Met à jour les compteurs rendus côté serveur (onglet « Commentaires »).
      router.refresh();
    } catch (err) {
      setSendError(
        (err as ApiError).status === 401
          ? "Votre session a expiré, reconnectez-vous."
          : "Le commentaire n'a pas pu être envoyé. Réessayez.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      {comments === null && !loadError && (
        <div className="flex justify-center py-4 text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      )}
      {loadError && <EmptyState>Impossible de charger les commentaires pour le moment.</EmptyState>}
      {comments && comments.length === 0 && (
        <EmptyState>Aucun commentaire pour l&apos;instant. Posez la première question au créateur !</EmptyState>
      )}

      {comments && comments.length > 0 && (
        <ul aria-label={`${comments.length} commentaires`} className="space-y-4">
          {comments.map((c) => {
            const author = c.UserDisplayName || c.UserHandle || "Membre";
            return (
              <li key={c.ID} className="flex gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colorFor(c.UserHandle || author)}`}
                >
                  {initialsOf(author)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-gray-900">{author}</span>
                    {c.UserHandle && c.UserHandle !== author && (
                      <span className="text-xs text-gray-400">@{c.UserHandle}</span>
                    )}
                    <time dateTime={c.CreatedAt} className="text-[11px] text-gray-400">
                      {timeAgo(c.CreatedAt)}
                    </time>
                  </div>
                  <p className="mt-0.5 whitespace-pre-line break-words text-sm leading-6 text-gray-600">{c.BodyMD}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {authed ? (
        <form onSubmit={handleSubmit} className="border-t border-gray-100 pt-4">
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                // Ctrl/Cmd + Entrée envoie.
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleSubmit(e);
              }}
              placeholder="Ajouter un commentaire…"
              aria-label="Votre commentaire"
              rows={2}
              maxLength={2000}
              disabled={sending}
              className="min-h-[52px] flex-1 resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending}
              aria-label="Envoyer le commentaire"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40"
            >
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
            </button>
          </div>
          {sendError && <p className="mt-2 text-xs text-red-600">{sendError}</p>}
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-600">
          <span>Connectez-vous pour rejoindre la discussion.</span>
          <AuthTrigger view="login" className="font-semibold text-orange-600 hover:underline">
            Se connecter
          </AuthTrigger>
        </div>
      )}
    </div>
  );
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-6 text-center text-sm text-gray-500">
      <MessageCircle className="h-6 w-6 text-gray-300" />
      <p>{children}</p>
    </div>
  );
}
