// lib/safe-url.ts — liens saisis par les utilisateurs (site, GitHub, doc…).
// N'accepte que http(s) vers un vrai nom de domaine : écarte `javascript:`,
// `data:` et les valeurs fantaisistes avant qu'elles ne deviennent un href.

/** URL normalisée si elle est en http(s) vers un hôte valide, sinon undefined. */
export function safeHttpUrl(raw: string | null | undefined): string | undefined {
  const v = raw?.trim();
  if (!v) return undefined;
  try {
    const u = new URL(v);
    if (u.protocol !== "http:" && u.protocol !== "https:") return undefined;
    if (!u.hostname.includes(".") || u.username || u.password) return undefined;
    return u.href;
  } catch {
    return undefined;
  }
}
