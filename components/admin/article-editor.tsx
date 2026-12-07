"use client";

// components/admin/article-editor.tsx — relire, corriger, publier un article.
// Sert à la fois pour une proposition de la communauté, un article publié et
// un nouvel article écrit par la rédaction (sans id).
import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  EyeOff,
  Loader2,
  RotateCcw,
  Send,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import { authApi, newsAdminApi, type ApiError, type NewsEditorBody } from "@/lib/api";
import { CountrySelect } from "@/components/ui/country-select";
import {
  ACTION_LABELS,
  FIELD_LABELS,
  NEWS_CATEGORIES,
  STATUS_LABELS,
  STATUS_STYLES,
  VARIANT_OPTIONS,
  categoryLabel,
  relativeTime,
} from "@/lib/news";
import type { NewsArticle, NewsCategory, NewsHistoryEntry } from "@/types/news";
import { NewsCard } from "@/components/public/actualites/NewsCard";
import { EditorGate, currentToken } from "./editor-gate";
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

/* -------------------------------------------------------------------------- */
/*  Formulaire                                                                */
/* -------------------------------------------------------------------------- */

function toForm(a: NewsArticle): Form {
  return {
    title: a.title,
    excerpt: a.excerpt,
    bodyMd: a.bodyMd ?? "",
    coverImageUrl: a.coverImageUrl ?? "",
    coverImageCaption: a.coverImageCaption ?? "",
    category: a.category,
    countryCode: a.countryCode ?? "",
    sourceName: a.source.name,
    sourceUrl: a.source.url,
    sourceVerified: !!a.source.verified,
    variant: a.variant ?? "default",
    badgeText: a.badgeText ?? "",
  };
}

function toBody(f: Form): NewsEditorBody {
  return {
    title: f.title.trim(),
    excerpt: f.excerpt.trim(),
    body_md: f.bodyMd.trim(),
    cover_image_url: f.coverImageUrl.trim(),
    cover_image_caption: f.coverImageCaption.trim(),
    category: f.category,
    country_code: f.countryCode,
    source_name: f.sourceName.trim(),
    source_url: f.sourceUrl.trim(),
    source_verified: f.sourceVerified,
    variant: f.variant,
    badge_text: f.badgeText.trim(),
  };
}

/* -------------------------------------------------------------------------- */
/*  Éditeur                                                                   */
/* -------------------------------------------------------------------------- */

export function ArticleEditor({ id }: { id?: string }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8 lg:px-8">
      <EditorGate>{(token) => <Editor token={token} id={id} />}</EditorGate>
    </main>
  );
}

type Busy = null | "save" | "publish" | "approve" | "reject" | "feature" | "unpublish" | "republish" | "upload";

function Editor({ token, id }: { token: string; id?: string }) {
  const router = useRouter();
  const isNew = !id;
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [history, setHistory] = useState<NewsHistoryEntry[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "missing" | "error">(isNew ? "ready" : "loading");
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [saved, setSaved] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<Busy>(null);
  const [dialog, setDialog] = useState<null | "reject" | "unpublish">(null);
  // Date affichée dans l'aperçu d'un nouvel article (figée à l'ouverture).
  const [openedAt] = useState(() => new Date().toISOString());

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);
  const status = article?.status;
  const tk = () => currentToken(token);

  const apply = useCallback((a: NewsArticle) => {
    setArticle(a);
    setForm(toForm(a));
    setSaved(toForm(a));
  }, []);

  const reload = useCallback(async () => {
    if (!id) return;
    const t = currentToken(token);
    try {
      const [a, h] = await Promise.all([newsAdminApi.get(t, id), newsAdminApi.history(t, id)]);
      apply(a);
      setHistory(h);
      setLoadState("ready");
    } catch (err) {
      setLoadState((err as ApiError).status === 404 ? "missing" : "error");
    }
  }, [id, token, apply]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      if (!cancelled) await reload();
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  // Avertit avant de quitter la page avec des modifications non enregistrées.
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

  function checkForm() {
    const e = validate(form);
    setErrors(e);
    const first = FIELD_ORDER.find((f) => e[f]);
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      toast.error("Corrigez les champs signalés.");
      return false;
    }
    return true;
  }

  function fail(err: unknown) {
    const e = err as ApiError;
    const field = e.field ? SERVER_FIELDS[e.field] : undefined;
    if (field) {
      setErrors((prev) => ({ ...prev, [field]: MESSAGES[field] }));
      document.getElementById(`f-${field}`)?.focus();
      toast.error("Corrigez le champ signalé.");
    } else if (e.code === "invalid_status") {
      toast.error("L'article a changé d'état entre-temps. Page rechargée.");
      reload();
    } else if (e.status === 401 || e.status === 403) {
      toast.error("Session expirée ou accès refusé. Reconnectez-vous.");
    } else {
      toast.error("L'opération a échoué. Réessayez.");
    }
  }

  async function run(action: Exclude<Busy, null>, fn: () => Promise<void>) {
    setBusy(action);
    try {
      await fn();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(null);
    }
  }

  /** Enregistre les modifications en cours ; renvoie false si le formulaire est invalide. */
  async function persist(): Promise<boolean> {
    if (!checkForm()) return false;
    if (!id || !dirty) return true;
    const a = await newsAdminApi.update(tk(), id, toBody(form));
    apply(a);
    return true;
  }

  const save = () =>
    run("save", async () => {
      if (isNew) {
        if (!checkForm()) return;
        const a = await newsAdminApi.create(tk(), { ...toBody(form), publish: false });
        setSaved(form); // évite l'avertissement de sortie pendant la redirection
        toast.success("Brouillon enregistré : il attend dans « À relire ».");
        router.replace(`/admin/actualites/${a.id}`);
        return;
      }
      if (await persist()) {
        toast.success("Modifications enregistrées.");
        reload();
      }
    });

  const publishNew = () =>
    run("publish", async () => {
      if (!checkForm()) return;
      const a = await newsAdminApi.create(tk(), { ...toBody(form), publish: true });
      setSaved(form);
      toast.success("Article publié.");
      router.replace(`/admin/actualites/${a.id}`);
    });

  const approve = () =>
    run("approve", async () => {
      if (!id || !(await persist())) return;
      await newsAdminApi.approve(tk(), id, {
        source_verified: form.sourceVerified,
        variant: form.variant,
        badge_text: form.badgeText.trim(),
      });
      toast.success("Proposition publiée.");
      await reload();
    });

  const reject = (reason: string) =>
    run("reject", async () => {
      if (!id) return;
      await newsAdminApi.reject(tk(), id, reason);
      setDialog(null);
      toast.success("Proposition refusée. L'auteur verra le motif.");
      await reload();
    });

  const toggleFeature = () =>
    run("feature", async () => {
      if (!id || !article) return;
      if (article.isFeatured) await newsAdminApi.unfeature(tk(), id);
      else await newsAdminApi.feature(tk(), id);
      toast.success(article.isFeatured ? "Retiré de la une." : "Article mis à la une.");
      await reload();
    });

  const unpublish = () =>
    run("unpublish", async () => {
      if (!id) return;
      await newsAdminApi.unpublish(tk(), id);
      setDialog(null);
      toast.success("Article dépublié : il n'est plus visible sur le site.");
      await reload();
    });

  const republish = () =>
    run("republish", async () => {
      if (!id) return;
      await newsAdminApi.republish(tk(), id);
      toast.success("Article republié.");
      await reload();
    });

  async function uploadCover(file: File) {
    if (!["image/jpeg", "image/png", "image/gif"].includes(file.type)) {
      setErrors((e) => ({ ...e, coverImageUrl: "Formats acceptés : JPG, PNG ou GIF." }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((e) => ({ ...e, coverImageUrl: "L'image doit peser 2 Mo maximum." }));
      return;
    }
    setBusy("upload");
    try {
      const { url } = await authApi.upload(tk(), file);
      set("coverImageUrl", url);
    } catch {
      toast.error("Échec de l'envoi de l'image.");
    } finally {
      setBusy(null);
    }
  }

  if (loadState === "loading") {
    return (
      <div className="flex justify-center py-24 text-gray-400">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Chargement" />
      </div>
    );
  }
  if (loadState === "missing" || loadState === "error") {
    return (
      <div className="mx-auto my-16 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center">
        <p className="text-sm text-gray-600">
          {loadState === "missing" ? "Cet article n'existe pas ou a été supprimé." : "Impossible de charger l'article."}
        </p>
        <Link href="/admin/actualites" className="mt-4 inline-block text-sm font-semibold text-primary">
          ← Retour à la rédaction
        </Link>
      </div>
    );
  }

  const heading = isNew
    ? "Nouvel article"
    : status === "pending"
      ? "Relire la proposition"
      : "Modifier l'article";

  return (
    <>
      {/* En-tête */}
      <div className="mb-6">
        <Link
          href="/admin/actualites"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" /> Rédaction
        </Link>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">{heading}</h1>
          {status && (
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status]}`}>
              {STATUS_LABELS[status]}
            </span>
          )}
          {article?.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-600">
              <Star className="h-3 w-3 fill-current" /> À la une
            </span>
          )}
        </div>
        {article && (
          <p className="mt-1 text-sm text-gray-500">
            {history.at(-1)?.action === "submitted" ? "Proposé" : "Créé"} par{" "}
            <span className="font-medium text-gray-700">
              {article.author.handle ? `@${article.author.handle}` : article.author.name}
            </span>{" "}
            {relativeTime(article.createdAt ?? "")}
          </p>
        )}
      </div>

      {status === "rejected" && article?.rejectionReason && (
        <div className="mb-6 flex gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            <span className="font-semibold">Motif du refus :</span> {article.rejectionReason}
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* Colonne principale : contenu */}
        <div className="space-y-6">
          <Card title="Contenu">
            <FieldBlock id="title" label="Titre" required error={errors.title} counter={[len(form.title), LIMITS.title[1]]}>
              <input
                id="f-title"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="Ex. Bantulingo déploie la synthèse vocale pour 12 dialectes"
                className={inputClass(!!errors.title)}
                aria-invalid={!!errors.title}
              />
            </FieldBlock>

            <FieldBlock
              id="excerpt"
              label="Résumé"
              required
              hint="Deux ou trois phrases : c'est ce qui s'affiche sur la carte."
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
              hint="Vérifiez que le lien ouvre bien l'article cité."
            >
              <div className="flex gap-2">
                <input
                  id="f-sourceUrl"
                  type="url"
                  value={form.sourceUrl}
                  onChange={(e) => set("sourceUrl", e.target.value)}
                  placeholder="https://techcabal.com/…"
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
              hint="Laissé vide, le nom du site est utilisé (ex. techcabal.com)."
              error={errors.sourceName}
            >
              <input
                id="f-sourceName"
                value={form.sourceName}
                onChange={(e) => set("sourceName", e.target.value)}
                placeholder="TechCabal"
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

          <Card title="Image de couverture">
            <CoverField
              url={form.coverImageUrl}
              caption={form.coverImageCaption}
              errors={errors}
              uploading={busy === "upload"}
              onUrl={(v) => set("coverImageUrl", v)}
              onCaption={(v) => set("coverImageCaption", v)}
              onFile={uploadCover}
            />
          </Card>
        </div>

        {/* Colonne latérale : publication, présentation, aperçu, historique.
            En premier sur mobile pour garder les actions à portée. */}
        <aside className="order-first space-y-6 lg:order-none">
          <Card title="Publication">
            {dirty && !isNew && (
              <p className="mb-3 flex items-center gap-2 text-xs font-medium text-amber-700">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> Modifications non enregistrées
              </p>
            )}
            <div className="flex flex-col gap-2">
              {isNew && (
                <>
                  <ActionButton primary busy={busy === "publish"} disabled={!!busy} onClick={publishNew} icon={<Send className="h-4 w-4" />}>
                    Publier maintenant
                  </ActionButton>
                  <ActionButton busy={busy === "save"} disabled={!!busy} onClick={save}>
                    Enregistrer le brouillon
                  </ActionButton>
                </>
              )}
              {status === "pending" && (
                <>
                  <ActionButton primary busy={busy === "approve"} disabled={!!busy} onClick={approve} icon={<Send className="h-4 w-4" />}>
                    Publier
                  </ActionButton>
                  <ActionButton busy={busy === "save"} disabled={!!busy || !dirty} onClick={save}>
                    Enregistrer
                  </ActionButton>
                  <ActionButton danger disabled={!!busy} onClick={() => setDialog("reject")} icon={<X className="h-4 w-4" />}>
                    Refuser…
                  </ActionButton>
                </>
              )}
              {status === "published" && (
                <>
                  <ActionButton primary busy={busy === "save"} disabled={!!busy || !dirty} onClick={save}>
                    Enregistrer les modifications
                  </ActionButton>
                  <ActionButton
                    busy={busy === "feature"}
                    disabled={!!busy}
                    onClick={toggleFeature}
                    icon={<Star className={`h-4 w-4 ${article?.isFeatured ? "fill-current text-orange-500" : ""}`} />}
                  >
                    {article?.isFeatured ? "Retirer de la une" : "Mettre à la une"}
                  </ActionButton>
                  <a
                    href={`/actualites/${article?.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                  >
                    Voir sur le site <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <ActionButton danger disabled={!!busy} onClick={() => setDialog("unpublish")} icon={<EyeOff className="h-4 w-4" />}>
                    Dépublier…
                  </ActionButton>
                </>
              )}
              {status === "archived" && (
                <>
                  <ActionButton primary busy={busy === "republish"} disabled={!!busy} onClick={republish} icon={<RotateCcw className="h-4 w-4" />}>
                    Republier
                  </ActionButton>
                  <ActionButton busy={busy === "save"} disabled={!!busy || !dirty} onClick={save}>
                    Enregistrer
                  </ActionButton>
                </>
              )}
              {status === "rejected" && (
                <ActionButton busy={busy === "save"} disabled={!!busy || !dirty} onClick={save}>
                  Enregistrer
                </ActionButton>
              )}
            </div>
          </Card>

          <Card title="Présentation">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-3 transition hover:bg-gray-50">
              <input
                type="checkbox"
                checked={form.sourceVerified}
                onChange={(e) => set("sourceVerified", e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-emerald-600"
              />
              <span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" /> Source vérifiée
                </span>
                <span className="mt-0.5 block text-xs text-gray-500">
                  J&apos;ai lu l&apos;article d&apos;origine et il confirme l&apos;information.
                </span>
              </span>
            </label>

            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-semibold text-gray-900">Style de carte</legend>
              <div className="grid grid-cols-3 gap-2">
                {VARIANT_OPTIONS.map((v) => (
                  <label
                    key={v.value}
                    title={v.hint}
                    className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-xs font-semibold transition ${
                      form.variant === v.value
                        ? "border-primary bg-primary/5 text-primary"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="variant"
                      value={v.value}
                      checked={form.variant === v.value}
                      onChange={() => set("variant", v.value)}
                      className="sr-only"
                    />
                    {v.label}
                  </label>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-gray-500">Utilisé quand l&apos;article n&apos;a pas d&apos;image.</p>
            </fieldset>

            <div className="mt-4">
              <FieldBlock
                id="badgeText"
                label="Badge"
                hint="Court texte mis en valeur sur la carte (ex. « Levée de 2 M$ »)."
                error={errors.badgeText}
                counter={[len(form.badgeText), LIMITS.badge]}
              >
                <input
                  id="f-badgeText"
                  value={form.badgeText}
                  onChange={(e) => set("badgeText", e.target.value)}
                  className={inputClass(!!errors.badgeText)}
                />
              </FieldBlock>
            </div>
          </Card>

          <Card title="Aperçu de la carte">
            <div inert className="mx-auto max-w-xs">
              <NewsCard article={previewArticle(form, article, openedAt)} />
            </div>
          </Card>

          {!isNew && history.length > 0 && <History entries={history} />}
        </aside>
      </div>

      {dialog === "reject" && (
        <RejectDialog busy={busy === "reject"} onCancel={() => setDialog(null)} onConfirm={reject} />
      )}
      {dialog === "unpublish" && (
        <ConfirmDialog
          title="Dépublier cet article ?"
          body={
            article?.isFeatured
              ? "Il disparaîtra du site et de la une. Vous pourrez le republier plus tard."
              : "Il disparaîtra du site. Vous pourrez le republier plus tard."
          }
          confirmLabel="Dépublier"
          busy={busy === "unpublish"}
          onCancel={() => setDialog(null)}
          onConfirm={unpublish}
        />
      )}
    </>
  );
}


/* -------------------------------------------------------------------------- */
/*  Actions, dialogues, historique                                            */
/* -------------------------------------------------------------------------- */

function ActionButton({
  children,
  onClick,
  primary,
  danger,
  busy,
  disabled,
  icon,
}: {
  children: ReactNode;
  onClick: () => void;
  primary?: boolean;
  danger?: boolean;
  busy?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const style = primary
    ? "bg-primary text-white hover:bg-primary-hover"
    : danger
      ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
      : "border border-gray-200 bg-white text-gray-700 hover:bg-gray-50";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={busy}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${style}`}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}

function DialogShell({ title, onCancel, children }: { title: string; onCancel: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-4 sm:items-center" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ConfirmDialog({
  title,
  body,
  confirmLabel,
  busy,
  onCancel,
  onConfirm,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <DialogShell title={title} onCancel={onCancel}>
      <p className="mt-2 text-sm text-gray-600">{body}</p>
      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ActionButton onClick={onCancel} disabled={busy}>
          Annuler
        </ActionButton>
        <button
          type="button"
          autoFocus
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {confirmLabel}
        </button>
      </div>
    </DialogShell>
  );
}

const REJECT_PRESETS = [
  "Source non vérifiable ou introuvable.",
  "Contenu promotionnel plutôt qu'informatif.",
  "Information déjà publiée sur AfriMakers.",
  "Hors sujet : ne concerne pas la tech africaine.",
];

function RejectDialog({ busy, onCancel, onConfirm }: { busy: boolean; onCancel: () => void; onConfirm: (r: string) => void }) {
  const [reason, setReason] = useState("");
  const n = len(reason);
  const valid = n >= 5 && n <= 500;
  return (
    <DialogShell title="Refuser la proposition" onCancel={onCancel}>
      <p className="mt-2 text-sm text-gray-600">L&apos;auteur verra ce motif dans le suivi de ses propositions.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {REJECT_PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setReason(p)}
            className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600 transition hover:border-gray-300 hover:bg-gray-50"
          >
            {p}
          </button>
        ))}
      </div>
      <textarea
        autoFocus
        rows={3}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Expliquez brièvement pourquoi…"
        aria-label="Motif du refus"
        className={`${inputClass(false)} mt-3 resize-y`}
      />
      <p className="mt-1 text-right text-[11px] tabular-nums text-gray-400">{n}/500</p>
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <ActionButton onClick={onCancel} disabled={busy}>
          Annuler
        </ActionButton>
        <button
          type="button"
          onClick={() => onConfirm(reason.trim())}
          disabled={busy || !valid}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          Refuser la proposition
        </button>
      </div>
    </DialogShell>
  );
}

function History({ entries }: { entries: NewsHistoryEntry[] }) {
  return (
    <Card title="Historique">
      <ol className="relative space-y-4 border-l border-gray-100 pl-4">
        {entries.map((e) => {
          const fields =
            e.action === "edited" && e.changes
              ? Object.keys(e.changes)
                  .map((k) => FIELD_LABELS[k] ?? k)
                  .join(", ")
              : "";
          const reason = e.action === "rejected" ? (e.changes?.reason as string | undefined) : undefined;
          return (
            <li key={e.id} className="relative text-sm">
              <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-gray-300" />
              <p className="text-gray-700">
                <span className="font-semibold text-gray-900">{e.actor.name || "Compte supprimé"}</span>{" "}
                {ACTION_LABELS[e.action] ?? e.action}
                {fields && <> {fields}</>}
              </p>
              {reason && <p className="mt-0.5 text-xs italic text-gray-500">« {reason} »</p>}
              <p className="mt-0.5 text-xs text-gray-400">{relativeTime(e.createdAt)}</p>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
