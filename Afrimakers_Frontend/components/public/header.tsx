"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, LogOut } from "lucide-react";
import { usePathname } from "next/navigation";
import AuthTrigger from "@/components/auth/auth-trigger";
import PublishButton from "@/components/public/publish-button";
import BrandLogo from "@/components/public/brand-logo";
import { tokenStore } from "@/lib/api";
import { authApi } from "@/lib/api";

const navLinks = [
  { label: "Accueil", href: "/" },
  { label: "Explorer", href: "/projets" },
  { label: "Créateurs", href: "/createurs" },   // ✅ corrigé
  { label: "Actualités", href: "/actualites" }, // ✅ corrigé
];

// Détecte si le lien est actif (segment racine uniquement)
function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const initial = tokenStore.getInitial()?.charAt(0)?.toUpperCase() ?? "U";
  const pathname = usePathname();

  useEffect(() => {
    const t = tokenStore.get();
    setIsAuthed(!!t);
    if (t) {
      authApi.me(t).then((r: any) => setAvatarUrl(r.avatar_url ?? null)).catch(() => {});
    } else {
      setAvatarUrl(null);
    }
  }, [pathname]);

  const logout = () => {
    tokenStore.clear();
    tokenStore.setRefresh("");
    tokenStore.clearInitial();
    setIsAuthed(false);
  };

  // Ferme le menu quand on passe en desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Bloque le scroll quand le menu mobile est ouvert
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Logo */}
        <BrandLogo iconSize={40} priority useWordmarkFont />

        {/* Nav desktop */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigation principale">
          {navLinks.map((link) => {
            const isActive = isLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative text-sm font-medium transition hover:text-primary ${
                  isActive
                    ? "font-semibold text-primary after:absolute after:-bottom-2 after:left-1/2 after:h-0.5 after:w-5 after:-translate-x-1/2 after:rounded-full after:bg-primary"
                    : "text-secondary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Actions desktop */}
        <div className="hidden items-center gap-5 md:flex">
          {isAuthed ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white overflow-hidden"
                aria-label="Menu utilisateur"
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="avatar" className="h-full w-full object-cover" />
                ) : (
                  initial
                )}
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-border bg-white py-2 shadow-lg">
                  <Link
                    href="/mon-profil"
                    onClick={() => setUserMenuOpen(false)}
                    className="block px-4 py-2 text-sm hover:bg-surface-muted"
                  >
                    Profil
                  </Link>
                  <button
                    type="button"
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="block w-full px-4 py-2 text-left text-sm hover:bg-surface-muted"
                  >
                    Déconnexion
                  </button>
                </div>
              )}
            </div>
          ) : (
            <AuthTrigger
              view="login"
              className="text-sm font-semibold text-foreground transition hover:text-primary"
            >
              Connexion
            </AuthTrigger>
          )}

          <PublishButton />
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="rounded-lg p-2 text-foreground hover:bg-surface-muted md:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          className="border-t border-border bg-white px-5 py-4 md:hidden"
          aria-label="Navigation mobile"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = isLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-3 text-sm font-medium hover:bg-surface-muted ${
                    isActive
                      ? "bg-surface-muted font-semibold text-primary"
                      : "text-foreground"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="my-2 h-px bg-border" />

            <AuthTrigger
              view="login"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-surface-muted"
            >
              Connexion
            </AuthTrigger>

            <PublishButton className="mt-2 w-full" />
          </div>
        </nav>
      )}
    </header>
  );
}