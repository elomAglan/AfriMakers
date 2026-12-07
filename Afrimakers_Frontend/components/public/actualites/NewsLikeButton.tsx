"use client";

// components/public/actualites/NewsLikeButton.tsx — « J'aime » sur une actualité.
import { useEffect, useState } from "react";
import { ThumbsUp } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "@/components/auth/auth-provider";
import { AUTH_CHANGED_EVENT, newsApi, tokenStore, type ApiError } from "@/lib/api";

export function NewsLikeButton({ articleId, initialCount }: { articleId: string; initialCount: number }) {
  const { openAuth } = useAuth();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setLiked(false);
        return;
      }
      try {
        const res = await newsApi.liked(token, articleId);
        if (!cancelled) setLiked(res.liked);
      } catch {
        // État inconnu : on laisse « non aimé ».
      }
    }
    load();
    window.addEventListener(AUTH_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, load);
    };
  }, [articleId]);

  async function toggle() {
    if (pending) return;
    const token = tokenStore.get();
    if (!token) {
      openAuth("login");
      return;
    }
    const was = liked;
    setLiked(!was);
    setCount((c) => c + (was ? -1 : 1));
    setPending(true);
    try {
      const res = was ? await newsApi.unlike(token, articleId) : await newsApi.like(token, articleId);
      setCount(res.likesCount);
    } catch (err) {
      const e = err as ApiError;
      if (e.code === "already_liked") setLiked(true);
      else if (was && e.status === 404) setLiked(false);
      else {
        setLiked(was);
        setCount((c) => c + (was ? 1 : -1));
        if (e.status === 401) openAuth("login");
        else toast.error("Action impossible pour le moment.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      aria-label={liked ? "Je n'aime plus" : "J'aime"}
      className={`flex items-center gap-1 rounded-lg p-2 text-xs font-medium transition ${
        liked ? "bg-orange-50 text-orange-600" : "text-gray-400 hover:bg-gray-100 hover:text-gray-700"
      }`}
    >
      <ThumbsUp className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
