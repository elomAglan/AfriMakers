"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { PublishFeature, PublishFormData, PublishTech } from "@/types/publish";
import { POPULAR_TECH, findTech, searchTech } from "@/lib/tech-catalog";
import { Counter, FieldError, Hint, IconButton, SectionHeader } from "./step-ui";

type Props = {
  data: PublishFormData;
  update: <K extends keyof PublishFormData>(key: K, value: PublishFormData[K]) => void;
  errorField?: string;
  stepError?: string;
};

const MAX_FEATURES = 6;
const MAX_TECH = 20;
const TITLE_MAX = 60;
const DESC_MAX = 160;

const FEATURE_EXAMPLES = ["Paiement par Mobile Money", "Mode hors-ligne", "Tableau de bord en temps réel"];

export function Step2Features({ data, update, errorField, stepError }: Props) {
  // Place le focus sur la section en erreur (même logique qu'à l'étape 1).
  useEffect(() => {
    if (errorField) document.getElementById(errorField)?.focus();
  }, [errorField]);

  return (
    // text-sm ici : les boutons héritent la taille (règle globale font: inherit).
    <div className="space-y-10 text-sm">
      <FeaturesSection
        features={data.features}
        onChange={(v) => update("features", v)}
        error={errorField === "features" ? stepError : undefined}
      />
      <TechSection
        techStack={data.techStack}
        onChange={(v) => update("techStack", v)}
        error={errorField === "techStack" ? stepError : undefined}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Fonctionnalités                                                            */
/* -------------------------------------------------------------------------- */

function FeaturesSection({
  features,
  onChange,
  error,
}: {
  features: PublishFeature[];
  onChange: (features: PublishFeature[]) => void;
  error?: string;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  const [prefill, setPrefill] = useState<string>("");
  const canAdd = features.length < MAX_FEATURES && editing === null;

  return (
    <section>
      <SectionHeader
        title="Fonctionnalités clés"
        subtitle="Ce que vos utilisateurs peuvent faire avec votre projet."
        count={features.length}
        max={MAX_FEATURES}
      />

      {features.length > 0 && (
        <ol className="mt-4 space-y-2">
          {features.map((f, i) =>
            editing === i ? (
              <li key={i}>
                <FeatureForm
                  initial={f}
                  submitLabel="Enregistrer"
                  onSubmit={(v) => {
                    onChange(features.map((old, j) => (j === i ? v : old)));
                    setEditing(null);
                  }}
                  onCancel={() => setEditing(null)}
                />
              </li>
            ) : (
              <li
                key={i}
                className="group flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                  <p className="mt-0.5 text-sm leading-5 text-gray-500">{f.description}</p>
                </div>
                <div className="flex shrink-0 gap-1">
                  <IconButton label={`Modifier « ${f.title} »`} onClick={() => setEditing(i)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton
                    label={`Supprimer « ${f.title} »`}
                    danger
                    onClick={() => onChange(features.filter((_, j) => j !== i))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </li>
            ),
          )}
        </ol>
      )}

      {canAdd && (
        <div className="mt-4">
          <FeatureForm
            // Remonte le formulaire quand on choisit un exemple, pour le pré-remplir.
            key={prefill}
            initial={{ title: prefill, description: "" }}
            inputId="features"
            submitLabel={features.length === 0 ? "Ajouter la fonctionnalité" : "Ajouter une autre fonctionnalité"}
            onSubmit={(v) => {
              onChange([...features, v]);
              setPrefill("");
            }}
          />
          {features.length === 0 && (
            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              <span>Exemples :</span>
              {FEATURE_EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setPrefill(ex)}
                  className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-gray-600 transition hover:border-primary/40 hover:text-primary"
                >
                  {ex}
                </button>
              ))}
            </p>
          )}
        </div>
      )}

      {features.length >= MAX_FEATURES && (
        <p className="mt-3 text-xs text-gray-500">
          Vous avez atteint {MAX_FEATURES} fonctionnalités : gardez les plus marquantes.
        </p>
      )}

      {error && <FieldError>{error}</FieldError>}
    </section>
  );
}

function FeatureForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
  inputId,
}: {
  initial: PublishFeature;
  onSubmit: (feature: PublishFeature) => void;
  onCancel?: () => void;
  submitLabel: string;
  inputId?: string;
}) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const descRef = useRef<HTMLTextAreaElement>(null);
  const uid = useId();
  const complete = title.trim() !== "" && description.trim() !== "";

  // Un exemple choisi remplit le titre : on enchaîne sur la description.
  useEffect(() => {
    if (initial.title && !initial.description) descRef.current?.focus();
  }, [initial.title, initial.description]);

  function submit() {
    if (!complete) return;
    onSubmit({ title: title.trim(), description: description.trim() });
    setTitle("");
    setDescription("");
  }

  return (
    <div className="space-y-3 rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-4">
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <label htmlFor={inputId ?? `${uid}-title`} className="text-xs font-semibold text-gray-700">
            Titre
          </label>
          <Counter value={title.length} max={TITLE_MAX} />
        </div>
        <input
          id={inputId ?? `${uid}-title`}
          type="text"
          value={title}
          maxLength={TITLE_MAX}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            // Entrée passe à la description plutôt que d'envoyer le formulaire.
            if (e.key === "Enter") {
              e.preventDefault();
              descRef.current?.focus();
            }
          }}
          placeholder="Ex. : Recherche de médecins à proximité"
          className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <label htmlFor={`${uid}-desc`} className="text-xs font-semibold text-gray-700">
            Description
          </label>
          <Counter value={description.length} max={DESC_MAX} />
        </div>
        <textarea
          id={`${uid}-desc`}
          ref={descRef}
          value={description}
          maxLength={DESC_MAX}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={(e) => {
            // Entrée valide, Maj+Entrée va à la ligne.
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={2}
          placeholder="Ex. : Trouvez un médecin disponible près de chez vous et réservez en deux clics."
          className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
        />
      </div>

      <Hint>Décrivez ce que l&apos;utilisateur peut faire, pas la technologie derrière.</Hint>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={submit}
          disabled={!complete}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {onCancel ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
          >
            Annuler
          </button>
        )}
        {/* Évite de perdre une fonctionnalité saisie mais pas ajoutée. */}
        {!onCancel && complete && (
          <span className="text-xs font-medium text-primary">N&apos;oubliez pas de l&apos;ajouter.</span>
        )}
        {!onCancel && !complete && (title || description) && (
          <span className="text-xs text-gray-400">Remplissez le titre et la description.</span>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Technologies                                                               */
/* -------------------------------------------------------------------------- */

function TechSection({
  techStack,
  onChange,
  error,
}: {
  techStack: PublishTech[];
  onChange: (techStack: PublishTech[]) => void;
  error?: string;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState("");
  const listId = useId();

  const names = techStack.map((t) => t.name);
  const suggestions = searchTech(query, names);
  const popular = POPULAR_TECH.filter((n) => !names.some((x) => x.toLowerCase() === n.toLowerCase()));
  const full = techStack.length >= MAX_TECH;

  function add(rawName: string) {
    const name = rawName.trim().replace(/,$/, "").trim();
    if (!name) return;
    if (full) return setNotice(`${MAX_TECH} technologies maximum.`);
    const known = findTech(name);
    const finalName = known?.name ?? name;
    if (names.some((n) => n.toLowerCase() === finalName.toLowerCase())) {
      setNotice(`${finalName} est déjà dans la liste.`);
      setQuery("");
      return;
    }
    onChange([...techStack, { name: finalName, category: known?.role ?? "Autre" }]);
    setQuery("");
    setActive(0);
    setNotice("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    const showList = open && suggestions.length > 0;
    if (e.key === "ArrowDown" && showList) {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && showList) {
      e.preventDefault();
      setActive((a) => (a - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      // Un nom tapé en entier (connu ou déjà ajouté) l'emporte sur la
      // suggestion surlignée : « flutter » ne doit pas donner « Flutterwave ».
      const typed = query.trim().replace(/,$/, "");
      const exact =
        findTech(typed) || names.some((n) => n.toLowerCase() === typed.toLowerCase());
      // Sauf si l'utilisateur a choisi une autre ligne avec les flèches.
      add(showList && (!exact || active > 0) ? suggestions[active].name : typed);
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Backspace" && !query && techStack.length > 0) {
      onChange(techStack.slice(0, -1));
    }
  }

  return (
    <section>
      <SectionHeader
        title="Technologies utilisées"
        subtitle="Langages, frameworks, services : tout ce qui fait tourner votre projet."
        count={techStack.length}
        max={MAX_TECH}
      />

      {/* Champ + puces : les technos ajoutées vivent dans le champ, comme des étiquettes. */}
      <div className="relative mt-4">
        <div
          className={`flex flex-wrap items-center gap-1.5 rounded-xl border bg-white p-2 transition focus-within:ring-2 ${
            error
              ? "border-red-400 focus-within:ring-red-500/15"
              : "border-gray-200 focus-within:border-primary focus-within:ring-primary/15"
          }`}
        >
          {techStack.map((t, i) => (
            <span
              key={t.name}
              className="inline-flex items-center gap-1 rounded-lg bg-gray-100 py-1 pl-2.5 pr-1 text-sm font-medium text-gray-800"
            >
              {t.name}
              {t.category && t.category !== "Autre" && (
                <span className="text-xs font-normal text-gray-400">· {t.category}</span>
              )}
              <button
                type="button"
                onClick={() => onChange(techStack.filter((_, j) => j !== i))}
                aria-label={`Retirer ${t.name}`}
                className="rounded p-0.5 text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
          <input
            id="techStack"
            type="text"
            role="combobox"
            aria-expanded={open && suggestions.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            value={query}
            disabled={full}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(0);
              setNotice("");
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setTimeout(() => setOpen(false), 120)}
            onKeyDown={onKeyDown}
            placeholder={
              full ? "Limite atteinte" : techStack.length ? "Ajouter une autre…" : "Tapez une technologie, ex. React"
            }
            className="min-w-40 flex-1 bg-transparent px-1.5 py-1.5 text-sm outline-none placeholder:text-gray-400"
          />
        </div>

        {open && suggestions.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
          >
            {suggestions.map((s, i) => (
              <li
                key={s.name}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                // mousedown : avant le blur du champ, qui fermerait la liste.
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(s.name);
                }}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm ${
                  i === active ? "bg-orange-50 text-gray-900" : "text-gray-700"
                }`}
              >
                <span className="font-medium">{s.name}</span>
                <span className="text-xs text-gray-400">{s.role}</span>
              </li>
            ))}
            {query.trim() && !findTech(query) && (
              <li
                role="option"
                aria-selected={false}
                onMouseDown={(e) => {
                  e.preventDefault();
                  add(query);
                }}
                className="flex cursor-pointer items-center gap-1.5 border-t border-gray-100 px-3 py-2 text-xs text-gray-500 hover:text-primary"
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter « {query.trim()} » tel quel
              </li>
            )}
          </ul>
        )}
      </div>

      {notice && <p className="mt-2 text-xs text-gray-500">{notice}</p>}

      {popular.length > 0 && !full && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-gray-500">Populaires :</span>
          {popular.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => add(name)}
              className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition hover:border-primary/40 hover:text-primary"
            >
              <Plus className="h-3 w-3" />
              {name}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3">
        <Hint>
          Entrée ou virgule pour valider. Ajoutez les outils que vous utilisez vraiment, même les plus simples
          (Firebase, Notion…).
        </Hint>
      </div>

      {error && <FieldError>{error}</FieldError>}
    </section>
  );
}
