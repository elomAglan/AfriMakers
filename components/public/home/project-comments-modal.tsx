"use client";

// components/public/home/project-comments-modal.tsx
import { useCallback, useEffect, useRef, useState } from "react";
import { X, Send, Loader2, MessageSquare } from "lucide-react";
import { type Project } from "@/lib/data";

type Comment = {
  id: string;
  author: string;
  initials: string;
  color: string;
  content: string;
  createdAt: string;
};

// ⚠️ Données mockées à remplacer par un fetch API
const MOCK_COMMENTS: Comment[] = [
  {
    id: "1",
    author: "Kofi Appiah",
    initials: "KA",
    color: "bg-yellow-100 text-yellow-700",
    content:
      "Super projet ! Vous gérez comment la latence USSD en zone rurale ?",
    createdAt: "Il y a 2h",
  },
  {
    id: "2",
    author: "Madeleine Ndongo",
    initials: "MN",
    color: "bg-blue-100 text-blue-700",
    content:
      "Bravo pour l'initiative, c'est exactement ce dont la région a besoin. Vous êtes ouverts aux contributions open source ?",
    createdAt: "Il y a 5h",
  },
  {
    id: "3",
    author: "Yannick Brou",
    initials: "YB",
    color: "bg-indigo-100 text-indigo-700",
    content:
      "Testé en sandbox, l'API est très propre. Hâte de voir la prochaine release !",
    createdAt: "Hier",
  },
];

type Props = {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
};

export default function ProjectCommentsModal({ project, isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <ProjectCommentsModalContent
      key={project.slug}
      project={project}
      onClose={onClose}
    />
  );
}

function ProjectCommentsModalContent({ project, onClose }: Omit<Props, "isOpen">) {
  const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Esc + focus trap
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusables = panel.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Scroll lock + focus initial
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = draft.trim();
      if (!trimmed || submitting) return;

      setSubmitting(true);
      setError("");

      try {
        // ⚠️ Remplacer par appel API réel
        await new Promise((r) => setTimeout(r, 700));

        const newComment: Comment = {
          id: crypto.randomUUID(),
          author: "Vous",
          initials: "VS",
          color: "bg-orange-100 text-orange-700",
          content: trimmed,
          createdAt: "À l'instant",
        };

        setComments((prev) => [newComment, ...prev]);
        setDraft("");
      } catch {
        setError("Impossible d'envoyer le commentaire. Réessayez.");
      } finally {
        setSubmitting(false);
      }
    },
    [draft, submitting]
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0C111D]/50 px-4 py-4 backdrop-blur-[2px] sm:items-center sm:py-10"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="comments-modal-title"
        className="flex w-full max-w-[560px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_60px_-12px_rgba(12,17,29,0.25)]"
        style={{ maxHeight: "min(85vh, 720px)" }}
      >
        {/* En-tête */}
        <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] px-6 py-4">
          <div className="min-w-0">
            <h2
              id="comments-modal-title"
              className="flex items-center gap-2 text-lg font-extrabold text-[#0C111D]"
            >
              <MessageSquare size={18} className="text-[#FF6154]" />
              Commentaires
            </h2>
            <p className="mt-0.5 truncate text-xs text-[#475467]">
              {project.name}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#475467] transition hover:bg-[#F2F4F7] hover:text-[#0C111D]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Liste des commentaires */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {comments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <MessageSquare size={32} className="text-[#D0D5DD]" />
              <p className="mt-3 text-sm text-[#475467]">
                Aucun commentaire pour le moment.
              </p>
              <p className="mt-1 text-xs text-[#98A2B3]">
                Soyez le premier à réagir !
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="flex gap-3">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${c.color}`}
                  >
                    {c.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-semibold text-[#0C111D]">
                        {c.author}
                      </span>
                      <span className="text-[11px] text-[#98A2B3]">
                        {c.createdAt}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm leading-6 text-[#475467]">
                      {c.content}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Formulaire */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#EAECF0] bg-[#F9FAFB] px-6 py-4"
        >
          {error && (
            <p role="alert" className="mb-2 text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as unknown as React.FormEvent);
                }
              }}
              placeholder="Ajouter un commentaire…"
              rows={2}
              disabled={submitting}
              className="min-h-[52px] flex-1 resize-none rounded-xl border border-[#EAECF0] bg-white px-4 py-3 text-sm text-[#0C111D] outline-none transition focus:border-[#FF6154] focus:ring-2 focus:ring-[#FF6154]/20 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!draft.trim() || submitting}
              aria-label="Envoyer le commentaire"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FF6154] text-white transition hover:bg-[#E55347] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {submitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Send size={18} />
              )}
            </button>
          </div>
          <p className="mt-2 text-[11px] text-[#98A2B3]">
            <kbd className="rounded border border-[#EAECF0] bg-white px-1 py-0.5 text-[10px]">
              Entrée
            </kbd>{" "}
            pour envoyer •{" "}
            <kbd className="rounded border border-[#EAECF0] bg-white px-1 py-0.5 text-[10px]">
              Maj+Entrée
            </kbd>{" "}
            pour un saut de ligne
          </p>
        </form>
      </div>
    </div>
  );
}