import type { NextConfig } from "next";

// En-têtes de sécurité envoyés sur toutes les pages.
const SECURITY_HEADERS = [
  // Interdit l'affichage du site dans une iframe (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
  // Le navigateur ne devine pas le type d'un fichier.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Les sites externes ne reçoivent que l'origine, jamais l'URL complète.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Image Docker : serveur autonome minimal (voir Dockerfile). Inchangé sinon.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  experimental: {
    agentFeedback: true,
    cacheComponents: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
