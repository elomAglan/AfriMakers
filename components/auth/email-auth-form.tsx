"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { authApi, authErrorMessage, startSession, type AuthResponse } from "@/lib/api";
import type { AuthView } from "./auth-provider";
import { FormError } from "./auth-page-shell";
import PasswordInput, { inputClass, labelClass, primaryButtonClass } from "./password-input";

type EmailAuthFormProps = {
  view: AuthView;
  onSwitchView: (view: AuthView) => void;
  /** Appelé après connexion / inscription réussie. */
  onSuccess: (res: AuthResponse) => void;
  /** Appelé quand on suit le lien « mot de passe oublié » (pour fermer le modal). */
  onNavigate: () => void;
};

/** Connexion / inscription par email + mot de passe. */
export default function EmailAuthForm({ view, onSwitchView, onSuccess, onNavigate }: EmailAuthFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const isSignup = view === "signup";

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (isSignup && password.length < 8) {
      setError("Le mot de passe doit faire au moins 8 caractères.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const res = isSignup
        ? await authApi.signup({ email, password })
        : await authApi.login({ email, password });
      startSession(res, email);
      onSuccess(res);
    } catch (err) {
      setError(authErrorMessage(err));
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 text-[15px]" noValidate>
      {error && <FormError>{error}</FormError>}

      <div>
        <label htmlFor="auth-email" className={labelClass}>
          Email
        </label>
        <input
          id="auth-email"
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

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="auth-password" className="text-sm font-semibold text-foreground">
            Mot de passe
          </label>
          {!isSignup && (
            <Link
              href="/mot-de-passe-oublie"
              onClick={onNavigate}
              className="text-sm font-medium text-primary hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          )}
        </div>
        <PasswordInput
          id="auth-password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby={isSignup ? "auth-password-hint" : undefined}
        />
        {isSignup && (
          <p id="auth-password-hint" className="mt-1.5 text-xs text-secondary">
            8 caractères minimum.
          </p>
        )}
      </div>

      <button type="submit" disabled={pending || !email || !password} className={primaryButtonClass}>
        {pending && <Loader2 size={18} className="animate-spin" />}
        {isSignup ? "Créer mon compte" : "Se connecter"}
      </button>

      <p className="text-center text-sm text-secondary">
        {isSignup ? "Déjà un compte ? " : "Pas encore de compte ? "}
        <button
          type="button"
          onClick={() => {
            setError("");
            onSwitchView(isSignup ? "login" : "signup");
          }}
          className="font-semibold text-primary hover:underline"
        >
          {isSignup ? "Se connecter" : "S'inscrire"}
        </button>
      </p>
    </form>
  );
}
