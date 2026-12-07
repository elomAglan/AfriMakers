"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Loader2, AlertCircle, Mail, ArrowLeft } from "lucide-react";
import { useAuth, type AuthProviderId, type AuthView } from "./auth-provider";
import { API_BASE, type AuthResponse } from "@/lib/api";
import EmailAuthForm from "./email-auth-form";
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
  /** false : pas encore branché côté serveur, bouton affiché mais désactivé. */
  available: boolean;
};

const primaryProviders: Provider[] = [
  { id: "google", label: "Google", icon: GoogleIcon, available: true },
  { id: "github", label: "GitHub", icon: GithubIcon, available: true },
  { id: "linkedin", label: "LinkedIn", icon: LinkedinIcon, available: false },
];

const secondaryProviders: Provider[] = [
  { id: "facebook", label: "Facebook", icon: FacebookIcon, available: false },
  { id: "apple", label: "Apple", icon: AppleIcon, available: false },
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

  return (
    <AuthModalContent
      key={`${view}-${isOpen}`}
      view={view}
      onClose={closeAuth}
    />
  );
}

type AuthModalContentProps = {
  view: AuthView;
  onClose: () => void;
};

function AuthModalContent({
  view: initialView,
  onClose,
}: AuthModalContentProps) {
  const router = useRouter();
  // Vue locale : basculer connexion/inscription ne remonte pas le modal.
  const [view, setView] = useState<AuthView>(initialView);
  const [mode, setMode] = useState<"providers" | "email">("providers");
  const [status, setStatus] = useState<Status>("idle");
  const [activeProvider, setActiveProvider] = useState<AuthProviderId | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState("");

  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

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
        'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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

  const startOAuth = useCallback((provider: Provider) => {
    if (!provider.available) return;
    setActiveProvider(provider.id);
    setStatus("loading");
    setErrorMessage("");
    window.location.href = `${API_BASE}/v1/auth/${provider.id}/start`;
  }, []);

  const handleEmailSuccess = useCallback(
    (res: AuthResponse) => {
      onClose();
      if (res.needs_handle) router.push("/completer-profil");
    },
    [onClose, router],
  );

  const cancelOAuth = useCallback(() => {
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
              <p className="font-semibold text-[#B42318]">
                Connexion impossible
              </p>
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

        {mode === "email" ? (
          <div className="px-6">
            <button
              type="button"
              onClick={() => setMode("providers")}
              className="mb-4 flex items-center gap-1.5 text-sm font-medium text-secondary transition hover:text-foreground"
            >
              <ArrowLeft size={16} />
              Autres options de connexion
            </button>
            <EmailAuthForm
              view={view}
              onSwitchView={setView}
              onSuccess={handleEmailSuccess}
              onNavigate={onClose}
            />
          </div>
        ) : (
          <>
            {/* Boutons OAuth principaux */}
            <div className="space-y-3 px-6">
              <button
                type="button"
                onClick={() => setMode("email")}
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-white px-5 py-3.5 text-[15px] font-semibold text-foreground transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Mail className="h-5 w-5 text-secondary" />
                Continuer avec un email
              </button>
              {primaryProviders.map((provider) => {
                const Icon = provider.icon;
                const isLoading =
                  status === "loading" && activeProvider === provider.id;

                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => startOAuth(provider)}
                    disabled={status === "loading" || !provider.available}
                    aria-busy={isLoading}
                    title={provider.available ? undefined : "Bientôt disponible"}
                    className="flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-white px-5 py-3.5 text-[15px] font-semibold text-foreground transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isLoading ? (
                      <Loader2
                        size={20}
                        className="animate-spin text-primary"
                      />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                    {isLoading
                      ? `Redirection vers ${provider.label}…`
                      : `Continuer avec ${provider.label}`}
                    {!provider.available && <SoonBadge />}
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
                      disabled={status === "loading" || !provider.available}
                      aria-busy={isLoading}
                      title={provider.available ? undefined : "Bientôt disponible"}
                      className="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-white px-4 py-3 text-sm font-semibold text-foreground transition hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isLoading ? (
                        <Loader2
                          size={18}
                          className="animate-spin text-primary"
                        />
                      ) : (
                        <Icon className="h-[18px] w-[18px]" />
                      )}
                      {provider.label}
                      {!provider.available && <SoonBadge />}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Conditions */}
        <div className="mt-7 border-t border-border px-6 py-6 text-center">
          <p className="mx-auto max-w-[400px] text-xs leading-5 text-secondary">
            En continuant, vous acceptez nos conditions d’utilisation et notre
            politique de confidentialité.
          </p>
        </div>
      </div>
    </div>
  );
}

function SoonBadge() {
  return (
    <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-secondary">
      Bientôt
    </span>
  );
}
