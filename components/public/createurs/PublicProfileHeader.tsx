"use client";

// components/public/createurs/PublicProfileHeader.tsx — carte d'identité du
// créateur (colonne de gauche) : qui il est, ses chiffres, ses compétences, ses liens.
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Globe,
  MapPin,
  MessageCircle,
  Pencil,
  Share2,
  ArrowUp,
  FolderGit2,
} from "lucide-react";
import { AUTH_CHANGED_EVENT, authApi, tokenStore } from "@/lib/api";
import type { PublicProfile } from "@/types/public-profile";
import { safeHttpUrl } from "@/lib/safe-url";
import { ShareButton } from "@/components/public/projets/detail/ShareButton";

type Props = { profile: PublicProfile; own: boolean };

/** Accepte « exemple.com », « @pseudo » (X) ou une URL complète ;
 *  undefined si le résultat n'est pas un lien http(s) valide. */
function toHref(kind: keyof PublicProfile["socials"], raw: string) {
  const v = raw.trim();
  // Un autre schéma (javascript:, data:…) n'est jamais accepté.
  if (/^[a-z][a-z0-9+-]*:(?!\d)/i.test(v) && !/^https?:\/\//i.test(v)) return undefined;
  let url = v;
  if (/^https?:\/\//i.test(v)) url = v;
  else if (kind === "twitter" && /^@?[A-Za-z0-9_]{1,15}$/.test(v))
    url = `https://x.com/${v.replace(/^@/, "")}`;
  else if (kind === "github" && /^[A-Za-z0-9-]{1,39}$/.test(v))
    url = `https://github.com/${v}`;
  else url = `https://${v}`;
  return safeHttpUrl(url);
}

function shortLabel(kind: keyof PublicProfile["socials"], href: string) {
  try {
    const u = new URL(href);
    const path = u.pathname.replace(/\/+$/, "");
    if (kind === "twitter") return path ? `@${path.split("/").pop()}` : "X";
    if (kind === "github") return path ? path.slice(1) : "GitHub";
    if (kind === "linkedin") return "LinkedIn";
    return (
      u.hostname.replace(/^www\./, "") + (path && path.length < 20 ? path : "")
    );
  } catch {
    return href;
  }
}

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

const LINK_ICONS: Record<
  keyof PublicProfile["socials"],
  (p: { className?: string }) => ReactNode
> = {
  website: Globe,
  github: GithubIcon,
  linkedin: Share2,
  twitter: MessageCircle,
};

/** Vrai si le visiteur connecté regarde son propre profil. */
export function useIsOwnProfile(handle: string) {
  const [own, setOwn] = useState(false);
  useEffect(() => {
    let cancelled = false;
    async function check() {
      const token = tokenStore.get();
      if (!token) {
        if (!cancelled) setOwn(false);
        return;
      }
      try {
        const me = await authApi.me(token);
        if (!cancelled)
          setOwn(
            !!me.handle && me.handle.toLowerCase() === handle.toLowerCase(),
          );
      } catch {
        if (!cancelled) setOwn(false);
      }
    }
    check();
    window.addEventListener(AUTH_CHANGED_EVENT, check);
    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGED_EVENT, check);
    };
  }, [handle]);
  return own;
}

export function PublicProfileHeader({ profile, own }: Props) {
  const location = [profile.city, profile.country].filter(Boolean).join(", ");
  const joined = profile.joinedAt
    ? new Date(profile.joinedAt).toLocaleDateString("fr-FR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      })
    : "";
  const initials = profile.fullName
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const links = (Object.keys(LINK_ICONS) as (keyof PublicProfile["socials"])[])
    .filter((k) => profile.socials[k]?.trim())
    .flatMap((k) => {
      const href = toHref(k, profile.socials[k]!);
      return href ? [{ kind: k, href, label: shortLabel(k, href), Icon: LINK_ICONS[k] }] : [];
    });
  const stats = [
    { label: "Projets", value: profile.stats.projectsCount, Icon: FolderGit2 },
    { label: "Votes reçus", value: profile.stats.supports, Icon: ArrowUp },
    {
      label: "Commentaires",
      value: profile.stats.comments,
      Icon: MessageCircle,
    },
  ];

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 sm:p-6">
      {/* Identité */}
      <div className="flex items-center gap-4 lg:flex-col lg:items-start">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatarUrl}
            alt=""
            className="h-20 w-20 shrink-0 rounded-2xl border border-gray-100 object-cover lg:h-24 lg:w-24"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-200 to-orange-100 text-2xl font-extrabold text-orange-700 lg:h-24 lg:w-24 lg:text-3xl"
          >
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-gray-900 sm:text-2xl">
            {profile.fullName}
          </h1>
          <p className="text-sm text-gray-500">@{profile.handle}</p>
          {profile.headline && (
            <p className="mt-1.5 text-sm font-medium text-orange-600">
              {profile.headline}
            </p>
          )}
        </div>
      </div>

      <ul className="mt-4 space-y-1.5 text-sm text-gray-600">
        {location && (
          <li className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
            <span>
              {profile.countryFlag && (
                <span className="mr-1">{profile.countryFlag}</span>
              )}
              {location}
            </span>
          </li>
        )}
        {joined && (
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0 text-gray-400" />
            Membre depuis {joined}
          </li>
        )}
      </ul>

      {/* Actions */}
      <div className="mt-5 flex gap-2">
        {own && (
          <Link
            href="/mon-profil"
            className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-gray-900 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            <Pencil className="h-4 w-4" /> Modifier le profil
          </Link>
        )}
        <ShareButton
          title={`${profile.fullName} sur AfriMakers`}
          path={`/createurs/${profile.handle}`}
          className={own ? "" : "flex-1 justify-center"}
        />
      </div>

      {/* Chiffres (masqués tant qu'aucun projet n'est publié : trois zéros n'informent pas) */}
      {profile.stats.projectsCount > 0 && (
        <dl className="mt-5 grid grid-cols-3 divide-x divide-gray-100 rounded-xl border border-gray-100">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="px-2 py-3 text-center">
              <dt className="flex items-center justify-center gap-1 text-[11px] text-gray-500">
                <Icon className="h-3 w-3" aria-hidden="true" />
                {label}
              </dt>
              <dd className="mt-0.5 text-lg font-extrabold tabular-nums text-gray-900">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {/* À propos */}
      <Block title="À propos">
        {profile.bio ? (
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
            {profile.bio}
          </p>
        ) : (
          <p className="text-sm text-gray-400">
            {own
              ? "Présentez-vous en quelques lignes depuis votre profil."
              : "Pas encore de présentation."}
          </p>
        )}
      </Block>

      {profile.stack.length > 0 && (
        <Block title="Compétences">
          <ul className="flex flex-wrap gap-1.5">
            {profile.stack.map((s) => (
              <li
                key={s.value}
                className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700"
              >
                {s.label}
              </li>
            ))}
          </ul>
        </Block>
      )}

      {links.length > 0 && (
        <Block title="Liens">
          <ul className="space-y-1">
            {links.map(({ kind, href, label, Icon }) => (
              <li key={kind}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 -mx-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-orange-600"
                >
                  <Icon className="h-4 w-4 shrink-0 text-gray-400 group-hover:text-orange-500" />
                  <span className="truncate">{label}</span>
                </a>
              </li>
            ))}
          </ul>
        </Block>
      )}
    </section>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5 border-t border-gray-100 pt-5">
      <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
        {title}
      </h2>
      {children}
    </div>
  );
}
