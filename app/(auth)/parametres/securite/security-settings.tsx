"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, MonitorSmartphone } from "lucide-react";
import { authApi, authErrorMessage, endSession, startSession, tokenStore, type ApiError } from "@/lib/api";
import { FormError, FormSuccess } from "@/components/auth/auth-page-shell";
import PasswordInput, { labelClass, primaryButtonClass } from "@/components/auth/password-input";
import AuthTrigger from "@/components/auth/auth-trigger";

type Account = { email: string; hasPassword: boolean };

const secondaryButtonClass =
  "flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-5 py-3 font-semibold text-foreground transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto";

export default function SecuritySettings() {
  const [account, setAccount] = useState<Account | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "signed-out">("loading");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      try {
        if (!token) throw new Error("signed out");
        const me = (await authApi.me(token)) as { email?: string; has_password?: boolean };
        if (cancelled) return;
        setAccount({ email: me.email ?? "", hasPassword: !!me.has_password });
        setState("ready");
      } catch {
        if (!cancelled) setState("signed-out");
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Sécurité</h1>
      <p className="mt-2 text-secondary">Gérez votre mot de passe et les appareils connectés à votre compte.</p>

      {state === "loading" && (
        <div className="mt-10 flex justify-center text-secondary">
          <Loader2 className="animate-spin" />
        </div>
      )}

      {state === "signed-out" && (
        <div className="mt-8 rounded-2xl border border-border bg-white p-6 text-center">
          <p className="text-secondary">Connectez-vous pour accéder à ces réglages.</p>
          <AuthTrigger view="login" className={`${primaryButtonClass} mx-auto mt-4 sm:w-auto`}>
            Se connecter
          </AuthTrigger>
        </div>
      )}

      {state === "ready" && account && (
        <div className="mt-8 space-y-6">
          <Section icon={<KeyRound size={20} />} title="Mot de passe">
            {account.hasPassword ? <ChangePasswordForm /> : <SetPasswordByEmail email={account.email} />}
          </Section>
          <Section icon={<MonitorSmartphone size={20} />} title="Appareils connectés">
            <SignOutEverywhere />
          </Section>
        </div>
      )}
    </main>
  );
}

function Section({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-white p-6 text-[15px]">
      <h2 className="flex items-center gap-2.5 text-lg font-bold text-foreground">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">{icon}</span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function ChangePasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    if (next.length < 8) return setError("Le nouveau mot de passe doit faire au moins 8 caractères.");
    if (next !== confirm) return setError("Les deux nouveaux mots de passe ne correspondent pas.");
    setPending(true);
    setError("");
    try {
      // Les autres appareils sont déconnectés ; celui-ci reçoit de nouveaux jetons.
      startSession(await authApi.changePassword(tokenStore.get() ?? "", current, next));
      setCurrent("");
      setNext("");
      setConfirm("");
      setSaved(true);
    } catch (err) {
      setError(
        (err as ApiError).code === "invalid_credentials"
          ? "Le mot de passe actuel est incorrect."
          : authErrorMessage(err),
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && <FormError>{error}</FormError>}
      {saved && <FormSuccess>Mot de passe modifié. Vos autres appareils ont été déconnectés.</FormSuccess>}
      <div>
        <label htmlFor="current-password" className={labelClass}>
          Mot de passe actuel
        </label>
        <PasswordInput
          id="current-password"
          autoComplete="current-password"
          required
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="new-password" className={labelClass}>
            Nouveau mot de passe
          </label>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            required
            value={next}
            onChange={(e) => setNext(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="confirm-password" className={labelClass}>
            Confirmation
          </label>
          <PasswordInput
            id="confirm-password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
      </div>
      <p className="text-xs text-secondary">8 caractères minimum. Vos autres appareils seront déconnectés.</p>
      <button
        type="submit"
        disabled={pending || !current || !next || !confirm}
        className={`${primaryButtonClass} sm:w-auto`}
      >
        {pending && <Loader2 size={18} className="animate-spin" />}
        Changer le mot de passe
      </button>
    </form>
  );
}

// Comptes Google/GitHub : ils définissent un mot de passe via le lien envoyé
// par email, qui prouve qu'ils possèdent la boîte (un jeton volé ne suffit pas).
function SetPasswordByEmail({ email }: { email: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function send() {
    setPending(true);
    setError("");
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="leading-6 text-secondary">
        Vous vous connectez avec Google ou GitHub. Définissez un mot de passe pour pouvoir aussi vous connecter avec
        votre email <span className="font-semibold text-foreground">{email}</span>.
      </p>
      {error && <FormError>{error}</FormError>}
      {sent ? (
        <FormSuccess>Lien envoyé à {email}. Il est valable 1 heure.</FormSuccess>
      ) : (
        <button type="button" onClick={send} disabled={pending} className={secondaryButtonClass}>
          {pending && <Loader2 size={18} className="animate-spin" />}
          Recevoir un lien pour définir un mot de passe
        </button>
      )}
    </div>
  );
}

function SignOutEverywhere() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function signOutEverywhere() {
    if (!window.confirm("Se déconnecter de tous les appareils, y compris celui-ci ?")) return;
    setPending(true);
    try {
      await authApi.logoutAll(tokenStore.get() ?? "");
    } catch {
      // On déconnecte quand même cet appareil ci-dessous.
    }
    endSession();
    router.push("/");
  }

  return (
    <div className="space-y-4">
      <p className="leading-6 text-secondary">
        Appareil perdu, ordinateur partagé ? Déconnectez votre compte partout à la fois. Il faudra vous reconnecter
        sur chaque appareil.
      </p>
      <button type="button" onClick={signOutEverywhere} disabled={pending} className={secondaryButtonClass}>
        {pending && <Loader2 size={18} className="animate-spin" />}
        Se déconnecter de tous les appareils
      </button>
    </div>
  );
}
