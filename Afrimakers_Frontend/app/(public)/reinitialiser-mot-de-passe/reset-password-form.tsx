"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, LinkIcon } from "lucide-react";
import { authApi, authErrorMessage, type ApiError } from "@/lib/api";
import AuthPageShell, { FormError } from "@/components/auth/auth-page-shell";
import PasswordInput, { labelClass, primaryButtonClass } from "@/components/auth/password-input";
import AuthTrigger from "@/components/auth/auth-trigger";

export default function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [linkInvalid, setLinkInvalid] = useState(!token);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      setError("Le mot de passe doit faire au moins 8 caractères.");
      return;
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setPending(true);
    setError("");
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      if ((err as ApiError).code === "invalid_token") setLinkInvalid(true);
      else setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <AuthPageShell title="Mot de passe modifié">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF3] text-[#079455]">
            <CheckCircle2 size={24} />
          </span>
          <p className="mt-4 leading-6 text-secondary">
            Votre nouveau mot de passe est enregistré. Par sécurité, vous avez été déconnecté de tous vos appareils.
          </p>
          <AuthTrigger view="login" className={`${primaryButtonClass} mt-6`}>
            Se connecter
          </AuthTrigger>
        </div>
      </AuthPageShell>
    );
  }

  if (linkInvalid) {
    return (
      <AuthPageShell title="Lien expiré">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FEF3F2] text-[#D92D20]">
            <LinkIcon size={22} />
          </span>
          <p className="mt-4 leading-6 text-secondary">
            Ce lien n&apos;est plus valable : il a déjà servi ou date de plus d&apos;une heure.
          </p>
          <Link href="/mot-de-passe-oublie" className={`${primaryButtonClass} mt-6 text-white`}>
            Recevoir un nouveau lien
          </Link>
        </div>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      title="Choisissez un nouveau mot de passe"
      description="Vous serez ensuite déconnecté de tous vos appareils."
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <FormError>{error}</FormError>}
        <div>
          <label htmlFor="password" className={labelClass}>
            Nouveau mot de passe
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            required
            autoFocus
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="mt-1.5 text-xs text-secondary">
            8 caractères minimum.
          </p>
        </div>
        <div>
          <label htmlFor="confirm" className={labelClass}>
            Confirmez le mot de passe
          </label>
          <PasswordInput
            id="confirm"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <button type="submit" disabled={pending || !password || !confirm} className={primaryButtonClass}>
          {pending && <Loader2 size={18} className="animate-spin" />}
          Enregistrer
        </button>
      </form>
    </AuthPageShell>
  );
}
