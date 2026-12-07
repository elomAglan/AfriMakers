"use client";

import { useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { authApi, authErrorMessage } from "@/lib/api";
import AuthPageShell, { FormError } from "@/components/auth/auth-page-shell";
import { inputClass, labelClass, primaryButtonClass } from "@/components/auth/password-input";
import AuthTrigger from "@/components/auth/auth-trigger";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await authApi.forgotPassword(email);
      setSentTo(email);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  const backToLogin = (
    <AuthTrigger view="login" className="font-semibold text-primary hover:underline">
      Retour à la connexion
    </AuthTrigger>
  );

  if (sentTo) {
    // Même message que le compte existe ou non : on ne révèle pas qui est inscrit.
    return (
      <AuthPageShell title="Vérifiez votre boîte mail" footer={backToLogin}>
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailCheck size={24} />
          </span>
          <p className="mt-4 leading-6 text-secondary">
            Si un compte existe pour <span className="font-semibold text-foreground">{sentTo}</span>, vous allez
            recevoir un lien pour choisir un nouveau mot de passe. Il est valable 1 heure.
          </p>
          <p className="mt-4 text-sm text-secondary">
            Rien reçu ? Regardez dans les spams, ou{" "}
            <button type="button" onClick={() => setSentTo(null)} className="font-semibold text-primary hover:underline">
              réessayez
            </button>
            .
          </p>
        </div>
      </AuthPageShell>
    );
  }

  return (
    <AuthPageShell
      title="Mot de passe oublié ?"
      description="Indiquez l'email de votre compte, nous vous enverrons un lien pour en choisir un nouveau."
      footer={backToLogin}
    >
      <form onSubmit={submit} className="space-y-4">
        {error && <FormError>{error}</FormError>}
        <div>
          <label htmlFor="email" className={labelClass}>
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={pending || !email} className={primaryButtonClass}>
          {pending && <Loader2 size={18} className="animate-spin" />}
          Envoyer le lien
        </button>
        <p className="text-center text-xs leading-5 text-secondary">
          Vous vous connectez avec Google ou GitHub ? Ce lien vous permet aussi de définir un mot de passe.
        </p>
      </form>
    </AuthPageShell>
  );
}
