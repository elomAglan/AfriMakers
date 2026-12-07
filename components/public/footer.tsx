
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AuthTrigger from "@/components/auth/auth-trigger";
import PublishButton from "@/components/public/publish-button";
import BrandLogo from "@/components/public/brand-logo";

const footerLinks = {
  plateforme: [
    { label: "Accueil", href: "/" },
    { label: "Explorer les projets", href: "/projets" },
    { label: "Créateurs", href: "/createurs" },
    { label: "Actualités", href: "/actualites" },
  ],
  communaute: [
    { label: "Créer un compte", view: "signup" as const },
    { label: "Se connecter", view: "login" as const },
  ],
};

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto max-w-7xl px-5 py-12 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <BrandLogo iconSize={40} useWordmarkFont />

            <p className="mt-4 max-w-md text-sm leading-7 text-secondary">
              La plateforme qui met en lumière les projets numériques
              africains, connecte les créateurs et fait découvrir les
              innovations du continent.
            </p>

            <AuthTrigger
              view="signup"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover"
            >
              Rejoindre la communauté
              <ArrowUpRight size={16} />
            </AuthTrigger>

            <div className="mt-5">
              <PublishButton />
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold text-foreground">
              La plateforme
            </h2>

            <ul className="mt-4 space-y-3">
              {footerLinks.plateforme.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-secondary transition hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-foreground">
              Communauté
            </h2>

            <ul className="mt-4 space-y-3">
              {footerLinks.communaute.map((link) => (
                <li key={link.label}>
                  <AuthTrigger
                    view={link.view}
                    className="text-sm text-secondary transition hover:text-primary"
                  >
                    {link.label}
                  </AuthTrigger>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border pt-6 text-sm text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p>
© 2026 AfriMakers. Tous droits réservés.          </p>

          <p>Imaginé pour les créateurs africains.</p>
        </div>
      </div>
    </footer>
  );
}
