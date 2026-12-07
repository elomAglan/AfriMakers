"use client";

import { Pencil, Check, ExternalLink } from "lucide-react";
import { countryByCode } from "@/lib/african-countries";
import type { PublishFormData } from "@/types/publish";

type Props = {
  data: PublishFormData;
  goToStep: (step: number) => void;
};

function Section({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-gray-100 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-primary hover:bg-orange-50"
        >
          <Pencil className="h-3 w-3" /> Modifier
        </button>
      </div>
      {children}
    </section>
  );
}

export function Step4Review({ data, goToStep }: Props) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Récapitulatif</h2>
        <p className="mt-1 text-sm text-gray-500">
          Vérifiez les informations avant de publier votre projet.
        </p>
      </div>

      <Section title="Informations" onEdit={() => goToStep(0)}>
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs font-medium text-gray-400">Nom</dt>
            <dd className="font-semibold text-gray-900">{data.name || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400">Catégorie</dt>
            <dd className="text-gray-900">
              {data.category === "Autre" && data.categoryOther?.trim()
                ? `Autre · ${data.categoryOther.trim()}`
                : data.category || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400">Pays</dt>
            <dd className="text-gray-900">
              {(() => {
                const c = countryByCode(data.countryCode);
                return c ? `${c.flag} ${c.name}` : "—";
              })()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400">Site web</dt>
            <dd>
              {data.website ? (
                <a href={data.website} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline">
                  {data.website}<ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-gray-400">Non renseigné</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400">Description</dt>
            <dd className="whitespace-pre-line text-gray-700">
              {data.description || "—"}
            </dd>
          </div>
        </dl>
      </Section>

      <Section title="Fonctionnalités clés" onEdit={() => goToStep(1)}>
        {data.features.length === 0 ? (
          <p className="text-sm text-gray-400">Aucune fonctionnalité ajoutée.</p>
        ) : (
          <ul className="space-y-2">
            {data.features.map((f, i) => (
              <li key={i} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{f.title}</p>
                  <p className="text-xs text-gray-500">{f.description}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Technologies" onEdit={() => goToStep(1)}>
        {data.techStack.length === 0 ? (
          <p className="text-sm text-gray-400">Aucune technologie ajoutée.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {data.techStack.map((t, i) => (
              <span key={i}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-700">
                {t.name}
                {t.category && t.category !== "Autre" && <span className="text-gray-400">· {t.category}</span>}
              </span>
            ))}
          </div>
        )}
      </Section>

      <Section title="Distribution" onEdit={() => goToStep(2)}>
        <div className="space-y-2 text-sm">
          <div>
            <dt className="text-xs font-medium text-gray-400">Modèle</dt>
            <dd className="font-semibold text-gray-900">{data.license || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-gray-400">Open source</dt>
            <dd>
              {data.license === "Open Source" ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-700">
                  <Check className="h-3 w-3" /> Oui
                </span>
              ) : (
                <span className="text-gray-500">Non</span>
              )}
            </dd>
          </div>
          {data.github && (
            <div>
              <dt className="text-xs font-medium text-gray-400">Dépôt de code</dt>
              <dd>
                <a href={data.github} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline">
                  {data.github}<ExternalLink className="h-3 w-3" />
                </a>
              </dd>
            </div>
          )}
        </div>
      </Section>

      <Section title="Équipe" onEdit={() => goToStep(2)}>
        {data.team.length === 0 ? (
          <p className="text-sm text-gray-400">Aucun membre ajouté.</p>
        ) : (
          <ul className="space-y-2">
            {data.team.map((m, i) => (
              <li key={i} className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-900">{m.name}</span>
                <span className="text-xs text-gray-500">{m.role}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}