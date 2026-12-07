"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  Briefcase,
  Check,
  CreditCard,
  Eye,
  Gift,
  Layers,
  Lock,
  Pencil,
  Plus,
  Trash2,
  Unlock,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import type { PublishFormData, PublishLicense, PublishTeamMember } from "@/types/publish";
import { authApi, tokenStore } from "@/lib/api";
import { FieldError, Hint, IconButton, SectionHeader } from "./step-ui";

type Props = {
  data: PublishFormData;
  update: <K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) => void;
  errorField?: string;
  stepError?: string;
};

const MAX_MEMBERS = 10;

/** Chaque modèle expliqué en une ligne : plus besoin d'astuce à part. */
const LICENSE_OPTIONS: { value: PublishLicense; label: string; description: string; icon: LucideIcon }[] = [
  { value: "Open Source", label: "Open Source", description: "Code public, réutilisable sous licence libre", icon: Unlock },
  { value: "Source disponible", label: "Source disponible", description: "Code consultable, réutilisation limitée", icon: Eye },
  { value: "Gratuit", label: "Gratuit", description: "Utilisation entièrement gratuite", icon: Gift },
  { value: "Freemium", label: "Freemium", description: "Gratuit, avec des options payantes", icon: Layers },
  { value: "Payant", label: "Payant", description: "Abonnement ou achat nécessaire", icon: CreditCard },
  { value: "Commercial", label: "Commercial", description: "Vendu aux entreprises (licences, B2B)", icon: Briefcase },
  { value: "Closed Source", label: "Code fermé", description: "Code privé, non publié", icon: Lock },
];

const ROLE_SUGGESTIONS = ["Fondateur·rice", "Développeur·se", "Designer", "Chef·fe de produit", "Marketing"];

export function Step3Team({ data, update, errorField, stepError }: Props) {
  useEffect(() => {
    if (errorField) document.getElementById(errorField)?.focus();
  }, [errorField]);

  const errorFor = (field: string) => (errorField === field ? stepError : undefined);

  return (
    // text-sm ici : les boutons héritent la taille (règle globale font: inherit).
    <div className="space-y-10 text-sm">
      <LicenseSection
        value={data.license}
        onChange={(v) => update("license", v)}
        error={errorFor("license")}
      />
      <RepoField
        value={data.github}
        required={data.license === "Open Source"}
        onChange={(v) => update("github", v)}
        error={errorFor("github")}
      />
      <TeamSection team={data.team} onChange={(v) => update("team", v)} error={errorFor("team")} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Modèle de distribution                                                     */
/* -------------------------------------------------------------------------- */

function LicenseSection({
  value,
  onChange,
  error,
}: {
  value: PublishLicense | "";
  onChange: (v: PublishLicense) => void;
  error?: string;
}) {
  return (
    <section>
      <SectionHeader
        title="Modèle de distribution"
        subtitle="Comment les gens accèdent-ils à votre projet ?"
        required
      />
      <div
        id="license"
        role="radiogroup"
        aria-label="Modèle de distribution"
        tabIndex={-1}
        className="mt-4 grid gap-2 outline-none sm:grid-cols-2"
      >
        {LICENSE_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(opt.value)}
              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                selected
                  ? "border-primary bg-orange-50/60 ring-1 ring-primary"
                  : error
                    ? "border-red-300 bg-white hover:border-gray-300"
                    : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  selected ? "bg-primary text-white" : "bg-gray-100 text-gray-600"
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-gray-900">{opt.label}</span>
                <span className="mt-0.5 block text-xs leading-4 text-gray-500">{opt.description}</span>
              </span>
              {selected && <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}
            </button>
          );
        })}
      </div>
      {error && <FieldError>{error}</FieldError>}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dépôt de code                                                              */
/* -------------------------------------------------------------------------- */

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

function RepoField({
  value,
  required,
  onChange,
  error,
}: {
  value: string;
  required: boolean;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <section>
      <label htmlFor="github" className="mb-1.5 flex items-center gap-1.5 font-semibold text-gray-900">
        <GithubIcon className="h-4 w-4" />
        Dépôt de code
        {required ? (
          <span className="text-primary">*</span>
        ) : (
          <span className="font-normal text-gray-400">(facultatif)</span>
        )}
      </label>
      <input
        id="github"
        type="url"
        inputMode="url"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://github.com/utilisateur/projet"
        className={`w-full rounded-xl border px-4 py-3 outline-none transition focus:ring-2 ${
          error
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : "border-gray-200 focus:border-primary focus:ring-primary/20"
        }`}
      />
      {error ? (
        <FieldError>{error}</FieldError>
      ) : (
        <p className="mt-1.5 text-xs text-gray-500">
          {required
            ? "Obligatoire pour un projet Open Source. GitHub, GitLab ou autre."
            : "GitHub, GitLab ou autre, si votre code est consultable."}
        </p>
      )}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Équipe                                                                     */
/* -------------------------------------------------------------------------- */

const AVATAR_COLORS = [
  "bg-orange-100 text-orange-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
];

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  );
}

/** Pseudo de l'utilisateur connecté, pour le bouton « M'ajouter ». */
function useMyHandle() {
  const [handle, setHandle] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const token = tokenStore.get();
      if (!token) return;
      try {
        const me = (await authApi.me(token)) as { handle?: string };
        if (!cancelled && me.handle) setHandle(me.handle);
      } catch {
        // Pas connecté ou API injoignable : le bouton ne s'affiche pas.
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);
  return handle;
}

function TeamSection({
  team,
  onChange,
  error,
}: {
  team: PublishTeamMember[];
  onChange: (team: PublishTeamMember[]) => void;
  error?: string;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  const [prefillName, setPrefillName] = useState("");
  const myHandle = useMyHandle();
  const canAdd = team.length < MAX_MEMBERS && editing === null;
  const alreadyIn = myHandle && team.some((m) => m.name.toLowerCase() === myHandle.toLowerCase());

  return (
    <section>
      <SectionHeader
        title="Équipe"
        subtitle="Les personnes qui ont construit le projet, vous compris."
        count={team.length}
        max={MAX_MEMBERS}
        required
      />

      {team.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {team.map((m, i) =>
            editing === i ? (
              <li key={i} className="sm:col-span-2">
                <MemberForm
                  initial={m}
                  submitLabel="Enregistrer"
                  onSubmit={(v) => {
                    onChange(team.map((old, j) => (j === i ? v : old)));
                    setEditing(null);
                  }}
                  onCancel={() => setEditing(null)}
                />
              </li>
            ) : (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-3">
                <span
                  aria-hidden
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    AVATAR_COLORS[i % AVATAR_COLORS.length]
                  }`}
                >
                  {initials(m.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-gray-900">{m.name}</p>
                  <p className="truncate text-xs text-gray-500">{m.role}</p>
                </div>
                <IconButton label={`Modifier ${m.name}`} onClick={() => setEditing(i)}>
                  <Pencil className="h-4 w-4" />
                </IconButton>
                <IconButton label={`Retirer ${m.name}`} danger onClick={() => onChange(team.filter((_, j) => j !== i))}>
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </li>
            ),
          )}
        </ul>
      )}

      {canAdd && (
        <div className="mt-4">
          {myHandle && !alreadyIn && (
            <button
              type="button"
              onClick={() => setPrefillName(myHandle)}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:border-primary/40 hover:text-primary"
            >
              <UserPlus className="h-3.5 w-3.5" />
              M&apos;ajouter (@{myHandle})
            </button>
          )}
          <MemberForm
            key={prefillName}
            initial={{ name: prefillName, role: "" }}
            inputId="team"
            submitLabel={team.length === 0 ? "Ajouter le membre" : "Ajouter un autre membre"}
            onSubmit={(v) => {
              onChange([...team, v]);
              setPrefillName("");
            }}
          />
        </div>
      )}

      {team.length >= MAX_MEMBERS && (
        <p className="mt-3 text-xs text-gray-500">{MAX_MEMBERS} membres maximum.</p>
      )}

      {error && <FieldError>{error}</FieldError>}
    </section>
  );
}

function MemberForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
  inputId,
}: {
  initial: PublishTeamMember;
  onSubmit: (member: PublishTeamMember) => void;
  onCancel?: () => void;
  submitLabel: string;
  inputId?: string;
}) {
  const [name, setName] = useState(initial.name);
  const [role, setRole] = useState(initial.role);
  const roleRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const complete = name.trim() !== "" && role.trim() !== "";

  // Nom pré-rempli (bouton « M'ajouter ») : on enchaîne sur le rôle.
  useEffect(() => {
    if (initial.name && !initial.role) roleRef.current?.focus();
  }, [initial.name, initial.role]);

  function submit() {
    if (!complete) return;
    onSubmit({ name: name.trim(), role: role.trim() });
    setName("");
    setRole("");
  }

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";

  return (
    <div className="space-y-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={inputId ?? `${uid}-name`} className="mb-1 block text-xs font-semibold text-gray-700">
            Nom
          </label>
          <input
            id={inputId ?? `${uid}-name`}
            type="text"
            value={name}
            maxLength={60}
            autoComplete="name"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                roleRef.current?.focus();
              }
            }}
            placeholder="Ex. : Aminata Diallo"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-role`} className="mb-1 block text-xs font-semibold text-gray-700">
            Rôle
          </label>
          <input
            id={`${uid}-role`}
            ref={roleRef}
            type="text"
            value={role}
            maxLength={40}
            onChange={(e) => setRole(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Ex. : Développeuse principale"
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-gray-500">Rôles fréquents :</span>
        {ROLE_SUGGESTIONS.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRole(r);
              roleRef.current?.focus();
            }}
            className={`rounded-full border px-2.5 py-1 transition ${
              role === r
                ? "border-primary bg-primary/10 text-primary"
                : "border-gray-200 bg-white text-gray-600 hover:border-primary/40 hover:text-primary"
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={!complete}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {onCancel ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-2 font-medium text-gray-600 transition hover:bg-gray-100"
          >
            Annuler
          </button>
        )}
        {!onCancel && complete && (
          <span className="text-xs font-medium text-primary">N&apos;oubliez pas de l&apos;ajouter.</span>
        )}
        {!onCancel && !complete && (name || role) && (
          <span className="text-xs text-gray-400">Remplissez le nom et le rôle.</span>
        )}
      </div>

      {!onCancel && <Hint>Entrée passe au rôle, puis ajoute le membre.</Hint>}
    </div>
  );
}
