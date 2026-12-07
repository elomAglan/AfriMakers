"use client";

import { Camera, CheckCircle2, FolderKanban } from "lucide-react";
import Link from "next/link";
import { flagOf } from "@/lib/data";
import type { ProfileFormData } from "@/types/profile";

type Props = {
  data: ProfileFormData;
  onEditPicture?: () => void;
};

export function ProfileHeader({ data, onEditPicture }: Props) {
  const initials = data.fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div className="relative shrink-0">
        {data.avatarUrl ? (
          <img src={data.avatarUrl} alt="avatar" className="h-20 w-20 rounded-full object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-xl font-extrabold text-orange-700">
            {initials}
          </div>
        )}
        <button
          type="button"
          onClick={onEditPicture}
          aria-label="Modifier la photo"
          className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow hover:bg-primary-hover"
        >
          <Camera className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-extrabold text-gray-900">{data.fullName}</h1>
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold text-green-700">
            <CheckCircle2 className="h-3 w-3" />
            Créateur Certifié
          </span>
        </div>
        <p className="mt-0.5 text-sm text-gray-500">@{data.handle}</p>
        <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <span>{flagOf(data.country)} {data.city}, {data.country}</span>
          <span>•</span>
          <span className="text-green-600">● En ligne</span>
        </p>
        <p className="mt-1 text-sm text-gray-700">
          {data.headline}
          <Link
            href="/mes-projets"
            className="ml-3 inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-hover"
          >
            <FolderKanban className="h-3.5 w-3.5" />
            Mes projets
          </Link>
        </p>
      </div>

    </header>
  );
}