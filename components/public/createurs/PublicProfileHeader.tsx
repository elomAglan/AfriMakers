"use client";

import Link from "next/link";
import {
  BadgeCheck,
  MapPin,
  Calendar,
  Share2,
  MessageCircle,
  MoreHorizontal,
  UserPlus,
  Globe,
  Code2,
} from "lucide-react";
import type { PublicProfile } from "@/types/public-profile";

type Props = { profile: PublicProfile };

export function PublicProfileHeader({ profile }: Props) {
  const joinedYear = new Date(profile.joinedAt).getFullYear();

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6">
      {/* Ligne 1 : avatar + infos + actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="relative shrink-0">
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-200 to-orange-100 text-3xl font-extrabold text-orange-700">
            {profile.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
          </div>
          {profile.isVerified && (
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ring-1 ring-gray-100">
              <BadgeCheck className="h-5 w-5 text-green-500" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-gray-900">{profile.fullName}</h1>
            <span className="text-sm text-gray-500">@{profile.handle}</span>
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <span>{profile.countryFlag}</span> {profile.city}, {profile.country}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-orange-600">{profile.headline}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500">
            {profile.makerRank && (
              <span className="inline-flex items-center gap-1 text-orange-600">
                🔥 Top Maker #{profile.makerRank} du mois
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" /> Inscrit en fév. {joinedYear}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">
            <UserPlus className="h-4 w-4" />
            Suivre
          </button>
          <button className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50">
            <MessageCircle className="h-4 w-4" />
            Contacter
          </button>
          <button
            aria-label="Plus d'options"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bio */}
      <p className="mt-5 rounded-xl bg-gray-50 p-4 text-sm leading-relaxed text-gray-700">
        « {profile.bio} »
      </p>

      {/* Stack + Socials */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
          Stack phare :
        </span>
        {profile.stack.map((s) => (
          <span
            key={s.value}
            className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700"
          >
            {s.label}
          </span>
        ))}

        <span className="ml-auto flex flex-wrap gap-1.5">
          {profile.socials.website && (
            <a
              href={profile.socials.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Globe className="h-3 w-3" />
              {profile.socials.website.replace(/^https?:\/\//, "")}
            </a>
          )}
          {profile.socials.github && (
            <a
              href={profile.socials.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Code2 className="h-3 w-3" />
              {profile.socials.github.replace(/^https?:\/\/(www\.)?github\.com\//, "")}
            </a>
          )}
          {profile.socials.linkedin && (
            <a
              href={profile.socials.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <Share2 className="h-3 w-3" />
              LinkedIn
            </a>
          )}
          {profile.socials.twitter && (
            <a
              href={profile.socials.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              𝕏 {profile.socials.twitter.replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//, "@")}
            </a>
          )}
        </span>
      </div>
    </section>
  );
}