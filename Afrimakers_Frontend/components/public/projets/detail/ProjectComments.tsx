"use client";

// components/public/projets/detail/ProjectComments.tsx
import { useState } from "react";
import { Send, Loader2 } from "lucide-react";
import { type ProjectDetail } from "@/lib/data";

type Comment = {
  id: string;
  author: string;
  initials: string;
  color: string;
  content: string;
  createdAt: string;
};

const MOCK: Comment[] = [
  {
    id: "1",
    author: "Kofi Appiah",
    initials: "KA",
    color: "bg-yellow-100 text-yellow-700",
    content: "Super projet ! Comment gérez-vous la latence USSD en zone rurale ?",
    createdAt: "Il y a 2h",
  },
];

export function ProjectComments({ project }: { project: ProjectDetail }) {
  const [comments, setComments] = useState<Comment[]>(MOCK);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 600));
    setComments((prev) => [
      {
        id: crypto.randomUUID(),
        author: "Vous",
        initials: "VS",
        color: "bg-orange-100 text-orange-700",
        content: trimmed,
        createdAt: "À l'instant",
      },
      ...prev,
    ]);
    setDraft("");
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <ul aria-label={`${project.comments} commentaires`} className="space-y-4">
        {comments.map((c) => (
          <li key={c.id} className="flex gap-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${c.color}`}>
              {c.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="text-sm font-semibold text-gray-900">{c.author}</span>
                <span className="text-[11px] text-gray-400">{c.createdAt}</span>
              </div>
              <p className="mt-0.5 text-sm leading-6 text-gray-600">{c.content}</p>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-gray-100 pt-4">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ajouter un commentaire…"
          rows={2}
          disabled={loading}
          className="min-h-[52px] flex-1 resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
        />
        <button
          type="submit"
          disabled={!draft.trim() || loading}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
        </button>
      </form>
    </div>
  );
}