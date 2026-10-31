"use client";

import { Link as LinkIcon, Globe, Share2, MessageCircle } from "lucide-react";
import type { ProfileFormData } from "@/types/profile";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.6 1.2 3.3.9.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
    </svg>
  );
}

type Props = {
  data: ProfileFormData;
  update: <K extends keyof ProfileFormData>(key: K, value: ProfileFormData[K]) => void;
};

const LINKS = [
  { key: "website" as const, label: "Portfolio / Site web personnel", icon: Globe, placeholder: "https://votresite.com" },
  { key: "github" as const, label: "GitHub", icon: GithubIcon, placeholder: "https://github.com/utilisateur" },
  { key: "linkedin" as const, label: "LinkedIn", icon: Share2, placeholder: "https://linkedin.com/in/utilisateur" },
  { key: "twitter" as const, label: "X (Twitter)", icon: MessageCircle, placeholder: "https://x.com/utilisateur" },
];

export function LinksSection({ data, update }: Props) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6">
      <div className="mb-4 flex items-center gap-2">
        <LinkIcon className="h-4 w-4 text-gray-400" />
        <h2 className="text-base font-bold text-gray-900">Mes liens & Réseaux professionnels</h2>
        <span className="ml-auto rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-500">
          Optionnel
        </span>
      </div>
      <p className="mb-5 text-xs text-gray-500">
        Connectez vos profils externes pour renforcer votre crédibilité.
      </p>

      <div className="space-y-4">
        {LINKS.map(({ key, label, icon: Icon, placeholder }) => (
          <div key={key}>
            <label htmlFor={key} className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700">
              <Icon className="h-3.5 w-3.5" />
              {label}
            </label>
            <input
              id={key}
              type="text"
              value={data[key]}
              onChange={(e) => update(key, e.target.value)}
              placeholder={placeholder}
              className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        ))}
      </div>
    </section>
  );
}