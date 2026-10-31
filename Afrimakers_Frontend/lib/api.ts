export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export type AuthResponse = {
  access_token: string;
  refresh_token: string;
  user: { id: string; handle?: string; email?: string; role?: string };
};

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401 && token) {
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
    ) as Error & { status?: number };
    err.status = res.status;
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
  logout: (token: string) => request<void>("/v1/auth/logout", { method: "POST" }, token),
  me: (token: string) => request<{ user_id: string }>("/v1/me", {}, token),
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
