export function sanitizeHandle(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 30);
}

export function isValidHandle(h: string): boolean {
  return /^[a-z0-9_-]{3,30}$/.test(h);
}

export async function countryNameToCode(name: string): Promise<string | null> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
    const res = await fetch(`${base}/v1/countries`);
    const list = (await res.json()) as { name: string; code: string }[];
    return list.find((c) => c.name === name)?.code ?? null;
  } catch {
    return null;
  }
}

const LINK_LABELS: Record<string, string> = {
  website: "du site web",
  github: "GitHub",
  linkedin: "LinkedIn",
  twitter: "X (Twitter)",
  avatar_url: "de la photo",
};

export function getSaveErrorMessage(err: unknown): string {
  const e = err as { code?: string; field?: string };
  if (e?.code === "invalid_url")
    return `Le lien ${LINK_LABELS[e.field ?? ""] ?? ""} n'est pas valide : utilisez une adresse web (https://…).`.replace("  ", " ");
  if (err instanceof Error) return err.message;
  return "Erreur inconnue";
}
export async function countryCodeToName(code: string): Promise<string> {
  try {
    const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
    const res = await fetch(`${base}/v1/countries`);
    const list = (await res.json()) as { name: string; code: string }[];
    return list.find((c) => c.code === code)?.name ?? code;
  } catch {
    return code;
  }
}

