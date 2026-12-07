import type { NewsArticle, NewsHistoryEntry, NewsStatus, NewsVariant } from "@/types/news";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export type AuthResponse = {
  access_token: string;
  refresh_token: string;
  user_id: string;
  /** L'utilisateur doit encore choisir son pseudo (/completer-profil). */
  needs_handle?: boolean;
};

/** Erreur d'API : `code` est le code machine renvoyé par le backend (ex. "rate_limited"). */
export type ApiError = Error & { status?: number; code?: string; field?: string };

/** Réponse de GET /v1/me. */
export type MeResponse = {
  user_id: string;
  email?: string;
  handle?: string;
  avatar_url?: string;
  country?: string;
  has_password?: boolean;
  role?: string;
};

/** Rôles qui donnent accès à l'espace Rédaction. */
export const EDITOR_ROLES = ["admin", "moderator"];

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  // Ne renouvelle la session que si c'est le jeton qui est refusé (pas, par
  // exemple, un mauvais mot de passe actuel, qui serait sinon rejoué).
  const tokenRejected =
    res.status === 401 &&
    ["invalid_token", "missing_token"].includes(
      ((await res.clone().json().catch(() => null)) as { code?: string } | null)?.code ?? "invalid_token",
    );
  if (tokenRejected && token) {
    const refresh = tokenStore.getRefresh();
    if (refresh) {
      try {
        const r = await authApi.refresh(refresh);
        tokenStore.set(r.access_token);
        tokenStore.setRefresh(r.refresh_token);
        headers.Authorization = `Bearer ${r.access_token}`;
        res = await fetch(`${API_BASE}${path}`, { ...init, headers });
      } catch {
        tokenStore.clear();
        tokenStore.clearInitial();
      }
    }
  }

  const text = await res.text();
  const body = text ? safeJson(text) : null;

  if (!res.ok) {
    const err = new Error(
      (body as { error?: string; message?: string } | null)?.error ??
        (body as { message?: string } | null)?.message ??
        `http_${res.status}`
    ) as ApiError;
    err.status = res.status;
    err.code = (body as { code?: string } | null)?.code;
    err.field = (body as { field?: string } | null)?.field;
    throw err;
  }
  return body as T;
}

function safeJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export const authApi = {
  signup: (body: { email: string; password: string; handle?: string }) =>
    request<AuthResponse>("/v1/auth/signup", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<AuthResponse>("/v1/auth/login", { method: "POST", body: JSON.stringify(body) }),
  refresh: (refreshToken: string) =>
    request<AuthResponse>("/v1/auth/refresh", { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) }),
  forgotPassword: (email: string) =>
    request<void>("/v1/auth/password/forgot", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (token: string, newPassword: string) =>
    request<void>("/v1/auth/password/reset", {
      method: "POST",
      body: JSON.stringify({ token, new_password: newPassword }),
    }),
  /** Déconnecte les autres appareils et renvoie une nouvelle paire de jetons pour celui-ci. */
  changePassword: (token: string, currentPassword: string, newPassword: string) =>
    request<AuthResponse>(
      "/v1/auth/password/change",
      { method: "POST", body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) },
      token,
    ),
  logoutAll: (token: string) => request<void>("/v1/auth/logout-all", { method: "POST" }, token),
  logout: (refreshToken: string) =>
    request<void>("/v1/auth/logout", { method: "POST", body: JSON.stringify({ refresh_token: refreshToken }) }),
  me: (token: string) => request<MeResponse>("/v1/me", {}, token),
  checkHandle: (handle: string) =>
    request<{ available: boolean }>(`/v1/users/handle-available?handle=${encodeURIComponent(handle)}`),
  setHandle: (token: string, handle: string) =>
    request<void>("/v1/me/handle", { method: "POST", body: JSON.stringify({ handle }) }, token),
  setCountry: (token: string, countryCode: string) =>
    request<void>("/v1/me/country", { method: "POST", body: JSON.stringify({ country_code: countryCode }) }, token),
  updateProfile: (token: string, body: Record<string, unknown>) =>
    request<void>("/v1/me", { method: "PATCH", body: JSON.stringify(body) }, token),
  upload: async (token: string, file: File): Promise<{ url: string }> => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${API_BASE}/v1/uploads`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const text = await res.text();
    const body = text ? safeJson(text) : null;
    if (!res.ok) {
      const msg = (body as { message?: string } | null)?.message ?? `upload failed: ${res.status}`;
      throw new Error(msg);
    }
    return (body as { url: string }) ?? { url: "" };
  },
  setAvatar: (token: string, avatarUrl: string) =>
    request<void>("/v1/me/avatar", { method: "PATCH", body: JSON.stringify({ avatar_url: avatarUrl }) }, token),
};

/** Corps de POST /v1/products (formulaire de publication). */
export type CreateProjectBody = {
  slug: string;
  name: string;
  tagline: string;
  description_md: string;
  website_url?: string;
  docs_url?: string;
  github_url?: string;
  is_open_source: boolean;
  category: string;
  country_code: string;
  license: string;
  publish_now: boolean;
  features: { title: string; description: string }[];
  tech_stack: { name: string; category: string }[];
  team_members: { name: string; role: string }[];
};

export const projectsApi = {
  /** Renvoie le produit créé (champs au format Go : Slug, Name…). */
  create: (token: string, body: CreateProjectBody) =>
    request<{ ID: string; Slug: string }>("/v1/products", { method: "POST", body: JSON.stringify(body) }, token),
  /** Supprime un brouillon (l'API refuse pour un projet publié). */
  remove: (token: string, id: string) => request<null>(`/v1/products/${id}`, { method: "DELETE" }, token),
};

/** Commentaire tel que renvoyé par l'API (noms de champs Go). */
export type ApiComment = {
  ID: number;
  UserHandle: string;
  UserDisplayName: string;
  BodyMD: string;
  CreatedAt: string;
};

export const commentsApi = {
  list: (launchId: string) => request<ApiComment[]>(`/v1/launches/${launchId}/comments`),
  create: (token: string, launchId: string, body: string) =>
    request<unknown>(`/v1/launches/${launchId}/comments`, { method: "POST", body: JSON.stringify({ body_md: body }) }, token),
};

export const votesApi = {
  /** L'utilisateur connecté a-t-il un vote actif sur ce lancement ? */
  mine: (token: string, launchId: string) =>
    request<{ voted: boolean }>(`/v1/launches/${launchId}/vote`, {}, token),
  vote: (token: string, launchId: string) =>
    request<unknown>(
      `/v1/launches/${launchId}/vote`,
      { method: "POST", headers: { "Idempotency-Key": crypto.randomUUID() } },
      token,
    ),
  unvote: (token: string, launchId: string) =>
    request<null>(`/v1/launches/${launchId}/vote`, { method: "DELETE" }, token),
};

/** Article tel que l'envoie le formulaire de la rédaction. */
/** Corps de POST /v1/news (proposition d'un membre). */
export type NewsSubmitBody = Omit<NewsEditorBody, "source_verified" | "variant" | "badge_text" | "publish">;

export type NewsEditorBody = {
  title: string;
  excerpt: string;
  body_md: string;
  cover_image_url: string;
  cover_image_caption: string;
  category: string;
  country_code: string;
  source_name: string;
  source_url: string;
  source_verified: boolean;
  variant: NewsVariant;
  badge_text: string;
  /** Création uniquement : publier tout de suite ou garder en brouillon. */
  publish?: boolean;
};

export type NewsStats = Record<NewsStatus, number>;

/** Espace Rédaction (rôles admin / moderator). */
export const newsAdminApi = {
  stats: (token: string) => request<NewsStats>("/v1/admin/news/stats", {}, token),
  list: (token: string, status: NewsStatus) =>
    request<NewsArticle[]>(`/v1/admin/news?status=${status}`, {}, token),
  get: (token: string, id: string) => request<NewsArticle>(`/v1/admin/news/${id}`, {}, token),
  history: (token: string, id: string) => request<NewsHistoryEntry[]>(`/v1/admin/news/${id}/history`, {}, token),
  create: (token: string, body: NewsEditorBody) =>
    request<NewsArticle>("/v1/admin/news", { method: "POST", body: JSON.stringify(body) }, token),
  update: (token: string, id: string, body: NewsEditorBody) =>
    request<NewsArticle>(`/v1/admin/news/${id}`, { method: "PATCH", body: JSON.stringify(body) }, token),
  approve: (token: string, id: string, body: Pick<NewsEditorBody, "source_verified" | "variant" | "badge_text">) =>
    request<NewsArticle>(`/v1/admin/news/${id}/approve`, { method: "POST", body: JSON.stringify(body) }, token),
  reject: (token: string, id: string, reason: string) =>
    request<null>(`/v1/admin/news/${id}/reject`, { method: "POST", body: JSON.stringify({ reason }) }, token),
  feature: (token: string, id: string) => request<null>(`/v1/admin/news/${id}/feature`, { method: "POST" }, token),
  unfeature: (token: string, id: string) =>
    request<null>(`/v1/admin/news/${id}/feature`, { method: "DELETE" }, token),
  unpublish: (token: string, id: string) =>
    request<null>(`/v1/admin/news/${id}/unpublish`, { method: "POST" }, token),
  republish: (token: string, id: string) =>
    request<null>(`/v1/admin/news/${id}/republish`, { method: "POST" }, token),
};

/** Carte projet renvoyée par les listes de l'API (/v1/products, /v1/me/projects…). */
export type ApiProductCard = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: string;
  countryCode?: string;
  logoUrl?: string;
  license?: string;
  isOpenSource: boolean;
  tags: string[];
  status: string;
  launchId?: string;
  launchDate?: string;
  votes: number;
  comments: number;
  creator: { handle: string; displayName: string; city?: string; avatarUrl?: string };
  createdAt: string;
  updatedAt: string;
};

export type CatalogStats = {
  projects: number;
  creators: number;
  countries: number;
  topCountries: { code: string; count: number }[];
};

export const newsletterApi = {
  subscribe: (email: string) =>
    request<void>("/v1/newsletter", { method: "POST", body: JSON.stringify({ email }) }),
};

export const catalogApi = {
  list: (limit = 50) => request<{ items: ApiProductCard[]; total: number }>(`/v1/products?limit=${limit}`),
  stats: () => request<CatalogStats>("/v1/stats"),
  mine: (token: string) => request<{ items: ApiProductCard[]; total: number }>("/v1/me/projects?limit=200", {}, token),
  myVotes: (token: string, launchIds: string[]) =>
    request<{ voted: string[] }>(`/v1/me/votes?launch_ids=${launchIds.map(encodeURIComponent).join(",")}`, {}, token),
};

export type NewsListParams = {
  limit?: number;
  offset?: number;
  q?: string;
  category?: string;
  country?: string;
  verified?: boolean;
  sort?: "recent" | "popular";
};

export const newsApi = {
  list: (p: NewsListParams = {}) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(p)) if (v !== undefined && v !== "" && v !== false) qs.set(k, String(v));
    return request<{ items: NewsArticle[]; total: number }>(`/v1/news?${qs}`);
  },
  featured: () => request<NewsArticle>("/v1/news/featured"),
  /** « Proposer une actualité » : part en relecture (statut pending). */
  submit: (token: string, body: NewsSubmitBody) =>
    request<NewsArticle>("/v1/news", { method: "POST", body: JSON.stringify(body) }, token),
  /** Mes propositions, toutes statuts confondus. */
  mine: (token: string) => request<NewsArticle[]>("/v1/me/news", {}, token),
  get: (slug: string) => request<NewsArticle>(`/v1/news/${encodeURIComponent(slug)}`),
  liked: (token: string, id: string) => request<{ liked: boolean }>(`/v1/news/${id}/like`, {}, token),
  like: (token: string, id: string) =>
    request<{ liked: boolean; likesCount: number }>(`/v1/news/${id}/like`, { method: "POST" }, token),
  unlike: (token: string, id: string) =>
    request<{ liked: boolean; likesCount: number }>(`/v1/news/${id}/like`, { method: "DELETE" }, token),
};

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : localStorage.getItem("access_token")),
  set: (t: string) => localStorage.setItem("access_token", t),
  clear: () => localStorage.removeItem("access_token"),
  getRefresh: () => (typeof window === "undefined" ? null : localStorage.getItem("refresh_token")),
  setRefresh: (t: string) => localStorage.setItem("refresh_token", t),
  getInitial: () => (typeof window === "undefined" ? null : localStorage.getItem("user_initial")),
  setInitial: (v: string) => localStorage.setItem("user_initial", v),
  clearInitial: () => localStorage.removeItem("user_initial"),
};

/** Événement émis quand la session change (connexion / déconnexion) : le header s'y abonne. */
export const AUTH_CHANGED_EVENT = "afrimakers:auth-changed";

/** Enregistre une session issue d'une connexion ou d'une inscription. */
export function startSession(res: AuthResponse, email?: string) {
  tokenStore.set(res.access_token);
  tokenStore.setRefresh(res.refresh_token);
  if (email) tokenStore.setInitial(email.charAt(0).toUpperCase());
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

/** Ferme la session locale et révoque le jeton côté serveur (sans bloquer l'UI). */
export function endSession() {
  const refreshToken = tokenStore.getRefresh();
  if (refreshToken) authApi.logout(refreshToken).catch(() => {});
  tokenStore.clear();
  tokenStore.setRefresh("");
  tokenStore.clearInitial();
  window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
}

/** Message en français pour les erreurs d'authentification connues. */
export function authErrorMessage(err: unknown): string {
  const e = err as ApiError;
  switch (e?.code) {
    case "invalid_credentials":
      return "Email ou mot de passe incorrect.";
    case "rate_limited":
      return "Trop de tentatives. Réessayez dans quelques minutes.";
    case "account_suspended":
      return "Ce compte a été suspendu.";
    case "email_taken":
      return "Un compte existe déjà avec cet email. Connectez-vous plutôt.";
    case "invalid_token":
      return "Ce lien est invalide ou a expiré.";
    case "invalid_input":
      // Messages exacts du backend (internal/auth : validatePassword, Signup).
      if (e.message.startsWith("password must be at least")) return "Le mot de passe doit faire au moins 8 caractères.";
      if (e.message.startsWith("password must be at most")) return "Le mot de passe est trop long (72 caractères maximum).";
      if (e.message === "a valid email is required") return "Adresse email invalide.";
      return "Informations invalides.";
  }
  if (e instanceof TypeError) return "Serveur injoignable. Vérifiez votre connexion.";
  return "Une erreur est survenue. Réessayez.";
}
