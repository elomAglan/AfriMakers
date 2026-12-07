import { Rocket } from "lucide-react";
import PublishButton from "@/components/public/publish-button";

export default function CreatorCta() {
  return (
    <div className="rounded-2xl border border-[#FFD9D4] bg-gradient-to-br from-[#FFF1EF] to-white p-5">
      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#FF6154]">
        <Rocket size={15} /> Espace créateurs
      </p>
      <h3 className="mt-3 text-lg font-extrabold leading-snug">
        Vous développez un projet numérique ?
      </h3>
      <p className="mt-2 text-sm leading-6 text-[#475467]">
        Publiez votre projet gratuitement en quelques minutes. Il est visible
        immédiatement par la communauté, et modéré uniquement en cas de
        signalement.
      </p>
      <div className="mt-4">
        <PublishButton className="w-full" />
      </div>
    </div>
  );
}