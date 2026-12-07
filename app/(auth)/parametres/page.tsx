"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi, tokenStore } from "@/lib/api";

export default function ParametresPage() {
  const router = useRouter();
  const [handle, setHandle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = tokenStore.get();
    if (!token) { router.replace("/"); return; }
    setLoading(true);
    setError("");
    try {
      await authApi.setHandle(token, handle);
      tokenStore.setInitial(handle);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="mb-4 text-2xl font-bold">Choisis ton pseudo</h1>
      <form onSubmit={submit} className="space-y-3">
        <input
          type="text"
          required
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="pseudo"
          className="w-full rounded-xl border border-border px-4 py-3 text-sm"
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white"
        >
          {loading ? "Enregistrement…" : "Continuer"}
        </button>
      </form>
    </main>
  );
}

