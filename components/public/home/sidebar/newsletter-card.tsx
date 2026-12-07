"use client";

import { useState } from "react";
import { Check, Loader2, Mail } from "lucide-react";
import { newsletterApi, type ApiError } from "@/lib/api";

export default function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError(null);
    try {
      await newsletterApi.subscribe(email.trim());
      setSubscribed(true);
      setEmail("");
    } catch (err) {
      const e = err as ApiError;
      setError(
        e.code === "invalid_email"
          ? "Cette adresse e-mail n'est pas valide."
          : e.code === "rate_limited"
            ? "Trop de tentatives. Réessayez plus tard."
            : "Inscription impossible pour le moment. Réessayez.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E4E7FF] bg-[#F4F5FF] p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1EF] text-[#FF6154]">
        <Mail size={19} />
      </span>
      <h3 className="mt-3 font-bold">Newsletter AfriMakers</h3>
      <p className="mt-1.5 text-sm leading-6 text-[#475467]">
        Chaque vendredi, recevez la sélection des 10 meilleurs produits tech
        africains dans votre boîte mail.
      </p>

      {subscribed ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-white p-3 text-sm font-semibold text-[#027A48]">
          <Check size={16} /> Merci ! Vous êtes inscrit.
        </p>
      ) : (
        <form onSubmit={subscribe} className="mt-4 space-y-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={!!error}
            placeholder="Votre adresse e-mail"
            className="h-11 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 text-sm outline-none focus:border-[#FF6154] focus:ring-2 focus:ring-orange-100"
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={sending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0C111D] text-sm font-bold text-white hover:opacity-90 disabled:opacity-60"
          >
            {sending ? <Loader2 size={15} className="animate-spin" /> : <>S&apos;abonner <Mail size={15} /></>}
          </button>
        </form>
      )}
      <p className="mt-3 text-[11px] text-[#475467]">
        Sans spam • 1 e-mail par semaine
      </p>
    </div>
  );
}