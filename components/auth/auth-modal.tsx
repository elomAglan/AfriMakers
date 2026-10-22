"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import { useAuth, type AuthProviderId, type AuthView } from "./auth-provider";
import BrandLogo from "@/components/public/brand-logo";
import {
  AppleIcon,
  FacebookIcon,
  GithubIcon,
  GoogleIcon,
  LinkedinIcon,
} from "./oauth-icons";

type Provider = {
  id: AuthProviderId;
  label: string;
  icon: (props: { className?: string }) => React.ReactElement;
};

const primaryProviders: Provider[] = [
  { id: "google", label: "Google", icon: GoogleIcon },
  { id: "github", label: "GitHub", icon: GithubIcon },
  { id: "linkedin", label: "LinkedIn", icon: LinkedinIcon },
];

const secondaryProviders: Provider[] = [
  { id: "facebook", label: "Facebook", icon: FacebookIcon },
  { id: "apple", label: "Apple", icon: AppleIcon },
];

type Status = "idle" | "loading" | "error";

const COPY = {
  signup: {
    title: "Rejoignez AfriMakers",
    description:
      "Découvrez et partagez les projets numériques africains avec la communauté.",
  },
  login: {
    title: "Bon retour sur AfriMakers",
    description:
      "Connectez-vous pour retrouver vos projets et votre communauté.",
  },
} as const;

export default function AuthModal() {
  const { isOpen, view, closeAuth } = useAuth();

  if (!isOpen) return null;

  // La clé force le remontage du contenu quand la vue change :
  // cela réinitialise les états de chargement / erreur sans setState dans un effet.
  return (
    <AuthModalContent key={`${view}-${isOpen}`} view={view} onClose={closeAuth} />
  );
}

type AuthModalContentProps = {
  view: AuthView;
  onClose: () => void;
};

function AuthModalContent({ view, onClose }: AuthModalContentProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [activeProvider, setActiveProvider] = useState<AuthProviderId | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const copy = COPY[view];

  // Ferme le modal avec la touche Échap + piège de focus.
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
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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

  // Empêche le défilement de l'arrière-plan et donne le focus au modal.
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Nettoyage du timer en cas de démontage.
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startOAuth = useCallback((provider: Provider) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    setActiveProvider(provider.id);
    setStatus("loading");
    setErrorMessage("");

    // Simulation du flux OAuth : l'intégration réelle sera branchée plus tard.
    timeoutRef.current = setTimeout(() => {
      setStatus("error");
      setErrorMessage(
        `La connexion avec ${provider.label} n'est pas encore configurée sur AfriMakers. L'intégration OAuth sera ajoutée ultérieurement.`,
      );
    }, 1400);
  }, []);

  const cancelOAuth = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setStatus("idle");
    setActiveProvider(null);
    setErrorMessage("");
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-[#0C111D]/50 px-4 py-8 backdrop-blur-[2px] sm:items-center sm:py-10"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        aria-describedby="auth-modal-description"
        className="w-full max-w-[520px] animate-[authModalIn_220ms_ease-out] rounded-2xl bg-white shadow-[0_24px_60px_-12px_rgba(12,17,29,0.25)]"
      >
        {/* En-tête : logo centré + bouton de fermeture */}
        <div className="relative flex items-center justify-center px-6 pb-2 pt-8">
          <BrandLogo iconSize={40} priority useWordmarkFont />

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-lg text-secondary transition hover:bg-surface-muted hover:text-foreground"
          >
            <X size={20} />
          </button>
        </div>

        {/* Titre + description */}
        <div className="px-6 pb-6 pt-5 text-center">
          <h2
            id="auth-modal-title"
            className="text-[26px] font-extrabold leading-tight tracking-tight text-foreground"
          >
            {copy.title}
          </h2>
          <p
            id="auth-modal-description"
            className="mx-auto mt-3 max-w-[380px] text-[15px] leading-6 text-secondary"
          >
            {copy.description}
          </p>
        </div>

        {/* Message d'erreur / annulation */}
        {status === "error" && (
          <div className="mx-6 mb-5 flex gap-3 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-4">
            <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#D92D20]" />
            <div className="text-sm">
              <p className="font-semibold text-[#B42318]">Connexion impossible</p>
              <p className="mt-1 leading-5 text-[#B42318]/80">{errorMessage}</p>
              <button
                type="button"
                onClick={cancelOAuth}
                className="mt-2 text-sm font-semibold text-[#B42318] underline underline-offset-2 hover:text-[#912018]"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Boutons OAuth principaux */}
        <div className="space-y-3 px-6">
          {primaryProviders.map((provider) => {
            const Icon = provider.icon;
            const isLoading =
              status === "loading" && activeProvider === provider.id;

            return (
              <button
                key={provider.id}
                type="button"
                onClick={() => startOAuth(provider)}
                disabled={status === "loading"}
                aria-busy={isLoading}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-white px-5 py-3.5 text-[15px] font-semibold text-foreground transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <Loader2 size={20} className="animate-spin text-primary" />
                ) : (
                  <Icon className="h-5 w-5" />
                )}
                {isLoading
                  ? `Redirection vers ${provider.label}…`
                  : `Continuer avec ${provider.label}`}
              </button>
            );
          })}
        </div>

        {/* Options secondaires */}
        <div className="px-6 pt-3">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase tracking-wide text-secondary">
              ou
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            {secondaryProviders.map((provider) => {
              const Icon = provider.icon;
              const isLoading =
                status === "loading" && activeProvider === provider.id;

              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => startOAuth(provider)}
                  disabled={status === "loading"}
                  aria-busy={isLoading}
                  className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <Loader2 size={18} className="animate-spin text-primary" />
                  ) : (
                    <Icon className="h-[18px] w-[18px]" />
                  )}
                  {provider.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conditions */}
        <div className="mt-7 border-t border-border px-6 py-6 text-center">
          <p className="mx-auto max-w-[400px] text-xs leading-5 text-secondary">
            En continuant, vous acceptez nos conditions d’utilisation et notre
            politique de confidentialité. La création de compte et la connexion
            sont gérées automatiquement.
          </p>
        </div>
      </div>
    </div>
  );
}
