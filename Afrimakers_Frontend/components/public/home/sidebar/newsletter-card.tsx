"use client";

import { useState } from "react";
import { Check, Mail } from "lucide-react";

export default function NewsletterCard() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event: React.FormEvent) {
    event.preventDefault();
    // TODO : envoyer l'email à l'API (newsletter)
    setSubscribed(true);
    setEmail("");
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
            placeholder="Votre adresse e-mail"
            className="h-11 w-full rounded-xl border border-[#EAECF0] bg-white px-3.5 text-sm outline-none focus:border-[#FF6154] focus:ring-2 focus:ring-orange-100"
          />
          <button
            type="submit"
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0C111D] text-sm font-bold text-white hover:opacity-90"
          >
            S&apos;abonner <Mail size={15} />
          </button>
        </form>
      )}
      <p className="mt-3 text-[11px] text-[#475467]">
        Sans spam • 1 e-mail par semaine
      </p>
    </div>
  );
}