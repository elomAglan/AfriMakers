import { FolderGit2, ArrowUp, UserPlus, Users } from "lucide-react";
import type { PublicProfileStats } from "@/types/public-profile";

type Props = { stats: PublicProfileStats };

const ITEMS = [
  { key: "projectsCount" as const, label: "Projets publiés", icon: FolderGit2, color: "text-orange-500 bg-orange-50" },
  { key: "supports" as const, label: "Soutiens reçus", icon: ArrowUp, color: "text-green-600 bg-green-50" },
  { key: "followers" as const, label: "Abonnés actifs", icon: UserPlus, color: "text-indigo-600 bg-indigo-50" },
  { key: "following" as const, label: "Abonnements", icon: Users, color: "text-purple-600 bg-purple-50" },
];

export function PublicProfileStats({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {ITEMS.map(({ key, label, icon: Icon, color }) => (
        <div
          key={key}
          className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4"
        >
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <p className="text-lg font-extrabold text-gray-900">{stats[key]}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}