"use client";

// components/public/actualites/ProposeNewsForm.tsx — « Proposer une actualité ».
// La proposition part en relecture : la rédaction la publie ou la refuse avec
// un motif, visible dans « Mes propositions ».
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "react-hot-toast";
import { AUTH_CHANGED_EVENT, authApi, newsApi, tokenStore, type ApiError } from "@/lib/api";
import { CountrySelect } from "@/components/ui/country-select";
import { NEWS_CATEGORIES, categoryLabel } from "@/lib/news";
import type { NewsCategory } from "@/types/news";
import { useAuth } from "@/components/auth/auth-provider";
import AuthTrigger from "@/components/auth/auth-trigger";
import { NewsCard } from "@/components/public/actualites/NewsCard";
import {
  BodyField,
  Card,
  CoverField,
  EMPTY_FORM,
  FIELD_ORDER,
  FieldBlock,
  LIMITS,
  MESSAGES,
  SERVER_FIELDS,
  inputClass,
  isHttpUrl,
  len,
  previewArticle,
  validate,
  type Errors,
  type Field,
  type Form,
} from "@/components/news/article-form";

/** Même plafond que l'API (propositions par 24 h). */
const DAILY_LIMIT = 5;

export function ProposeNewsForm() {
  const [session, setSession] = useState<"loading" | "signed-out" | "signed-in">("loading");

  useEffect(() => {
    const sync = () => setSession(tokenStore.get() ? "signed-in" : "signed-out");
    sync();
    window.addEventListener(AUTH_CHANGED_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGED_EVENT, sync);
  }, []);

  if (session === "loading") {
    return (
      <div className="flex justify-center py-24 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Chargement" />
      </div>
    );
  }
  if (session === "signed-out") {
    return (
      <div className="mx-auto my-12 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <p className="font-semibold text-gray-900">Connectez-vous pour proposer une actualité</p>
        <p className="mt-2 text-sm text-gray-500">
          Un compte permet à la rédaction de vous répondre et à vous de suivre vos propositions.
        </p>
        <AuthTrigger
          view="login"
          className="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Se connecter
        </AuthTrigger>
      </div>
    );
  }
  return <Proposal />;
}

function Proposal() {
  const { openAuth } = useAuth();
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [charter, setCharter] = useState(false);
  const [charterError, setCharterError] = useState(false);
  const [busy, setBusy] = useState<null | "send" | "upload">(null);
  const [sent, setSent] = useState(false);
  const [openedAt] = useState(() => new Date().toISOString());

  const dirty = !sent && JSON.stringify(form) !== JSON.stringify(EMPTY_FORM);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function set<K extends Field>(field: K, value: Form[K]) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function focusField(field: Field) {
    document.getElementById(`f-${field}`)?.focus();
  }

  function token() {
    const t = tokenStore.get();
    if (!t) openAuth("login");
    return t;
  }

  async function uploadCover(file: File) {
    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) {
      setErrors((e) => ({ ...e, coverImageUrl: "Formats acceptés : JPG, PNG ou GIF." }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((e) => ({ ...e, coverImageUrl: "L'image doit peser 2 Mo maximum." }));
      return;
    }
    const t = token();
    if (!t) return;
    setBusy("upload");
    try {
      const { url } = await authApi.upload(t, file);
      set("coverImageUrl", url);
    } catch {
      toast.error("Échec de l'envoi de l'image.");
    } finally {
      setBusy(null);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const errs = validate(form);
    setErrors(errs);
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (first) {
      focusField(first);
      return;
    }
    if (!charter) {
      setCharterError(true);
      document.getElementById("f-charter")?.focus();
      return;
    }
    const t = token();
    if (!t) return;

    setBusy("send");
    try {
      await newsApi.submit(t, {
        title: form.title.trim(),
        excerpt: form.excerpt.trim(),
        body_md: form.bodyMd.trim(),
        cover_image_url: form.coverImageUrl.trim(),
        cover_image_caption: form.coverImageCaption.trim(),
        category: form.category,
        country_code: form.countryCode,
        source_name: form.sourceName.trim(),
        source_url: form.sourceUrl.trim(),
      });
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      const apiErr = err as ApiError;
      const field = apiErr.field ? SERVER_FIELDS[apiErr.field] : undefined;
      if (field) {
        setErrors((prev) => ({ ...prev, [field]: MESSAGES[field] }));
        focusField(field);
      } else if (apiErr.code === "duplicate_source") {
        setErrors((prev) => ({ ...prev, sourceUrl: "Cet article a déjà été proposé ou publié sur AfriMakers." }));
        focusField("sourceUrl");
      } else if (apiErr.code === "rate_limited") {
        toast.error(`Vous avez atteint la limite de ${DAILY_LIMIT} propositions en 24 h. Réessayez demain.`);
      } else if (apiErr.status === 401) {
        openAuth("login");
      } else {
        toast.error("Envoi impossible pour le moment. Réessayez.");
      }
    } finally {
      setBusy(null);
    }
  }

  function restart() {
    setForm(EMPTY_FORM);
    setErrors({});
    setCharter(false);
    setSent(false);
  }

  if (sent) {
    return (
      <div className="mx-auto my-8 max-w-lg rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
        <h2 className="mt-3 text-lg font-bold text-gray-900">Merci, votre proposition est envoyée</h2>
        <p className="mt-2 text-sm text-gray-600">
          La rédaction va la relire. Vous verrez dans « Mes propositions » si elle est publiée, ou le motif si elle
          est refusée.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/mes-propositions"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Suivre mes propositions
          </Link>
          <button
            type="button"
            onClick={restart}
            className="inline-flex items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Proposer une autre actualité
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <div className="space-y-6">
        <Card title="L'information">
          <FieldBlock id="title" label="Titre" required error={errors.title} counter={[len(form.title), LIMITS.title[1]]}>
            <input
              id="f-title"
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Ex. Une startup béninoise lève 2 M$ pour digitaliser les pharmacies"
              className={inputClass(!!errors.title)}
              aria-invalid={!!errors.title}
            />
          </FieldBlock>

          <FieldBlock
            id="excerpt"
            label="Résumé"
            required
            hint="Deux ou trois phrases factuelles : qui, quoi, où. C'est ce qui s'affiche sur la carte."
            error={errors.excerpt}
            counter={[len(form.excerpt), LIMITS.excerpt[1]]}
          >
            <textarea
              id="f-excerpt"
              rows={3}
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              className={`${inputClass(!!errors.excerpt)} resize-y`}
              aria-invalid={!!errors.excerpt}
            />
          </FieldBlock>

          <BodyField value={form.bodyMd} error={errors.bodyMd} onChange={(v) => set("bodyMd", v)} />
        </Card>

        <Card title="Source">
          <FieldBlock
            id="sourceUrl"
            label="Lien de l'article d'origine"
            required
            error={errors.sourceUrl}
            hint="L'article de presse, le communiqué ou le billet qui annonce l'information."
          >
            <div className="flex gap-2">
              <input
                id="f-sourceUrl"
                type="url"
                value={form.sourceUrl}
                onChange={(e) => set("sourceUrl", e.target.value)}
                placeholder="https://…"
                className={inputClass(!!errors.sourceUrl)}
                aria-invalid={!!errors.sourceUrl}
              />
              {isHttpUrl(form.sourceUrl) && (
                <a
                  href={form.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-gray-200 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Ouvrir <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </FieldBlock>
          <FieldBlock
            id="sourceName"
            label="Nom du média"
            hint="Facultatif : laissé vide, le nom du site est utilisé."
            error={errors.sourceName}
          >
            <input
              id="f-sourceName"
              value={form.sourceName}
              onChange={(e) => set("sourceName", e.target.value)}
              placeholder="Ex. TechCabal"
              className={inputClass(!!errors.sourceName)}
            />
          </FieldBlock>
        </Card>

        <Card title="Classement">
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldBlock id="category" label="Catégorie" required error={errors.category}>
              <select
                id="f-category"
                value={form.category}
                onChange={(e) => set("category", e.target.value as NewsCategory)}
                className={inputClass(!!errors.category)}
                aria-invalid={!!errors.category}
              >
                <option value="">Choisir…</option>
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
            </FieldBlock>
            <FieldBlock id="countryCode" label="Pays concerné" error={errors.countryCode}>
              <CountrySelect
                id="f-countryCode"
                size="sm"
                value={form.countryCode}
                onChange={(code) => set("countryCode", code)}
                hasError={!!errors.countryCode}
                emptyLabel="Panafricain / non précisé"
              />
            </FieldBlock>
          </div>
        </Card>

        <Card title="Image (facultatif)">
          <CoverField
            url={form.coverImageUrl}
            caption={form.coverImageCaption}
            errors={errors}
            uploading={busy === "upload"}
            onUrl={(v) => set("coverImageUrl", v)}
            onCaption={(v) => set("coverImageCaption", v)}
            onFile={uploadCover}
          />
          <p className="text-xs text-gray-500">N&apos;utilisez qu&apos;une image que vous avez le droit de diffuser.</p>
        </Card>
      </div>

      <aside className="space-y-6">
        <Card title="Envoyer">
          <label
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${
              charterError ? "border-red-300 bg-red-50" : "border-gray-200"
            }`}
          >
            <input
              id="f-charter"
              type="checkbox"
              checked={charter}
              onChange={(e) => {
                setCharter(e.target.checked);
                setCharterError(false);
              }}
              className="mt-0.5 h-4 w-4 accent-orange-500"
              aria-invalid={charterError}
            />
            <span className="text-gray-700">
              J&apos;ai lu la{" "}
              <Link href="/charte-editoriale" target="_blank" className="font-semibold text-primary hover:underline">
                charte éditoriale
              </Link>{" "}
              et l&apos;information est sourcée.
            </span>
          </label>
          {charterError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              Cochez la case pour confirmer avoir lu la charte.
            </p>
          )}
          <button
            type="submit"
            disabled={!!busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
          >
            {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Envoyer à la rédaction
          </button>
          <p className="text-xs text-gray-500">
            Relue avant publication. {DAILY_LIMIT} propositions maximum par 24 h.
          </p>
        </Card>

        <Card title="Aperçu de la carte">
          <div inert className="mx-auto max-w-xs">
            <NewsCard article={previewArticle(form, null, openedAt)} />
          </div>
        </Card>
      </aside>
    </form>
  );
}
