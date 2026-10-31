import { ShieldCheck } from "lucide-react";

export default function CharterCard() {
  return (
    <div id="charte" className="rounded-2xl border border-[#EAECF0] bg-white p-5">
      <h3 className="flex items-center gap-2 font-bold">
        <ShieldCheck size={18} className="text-[#027A48]" /> Charte AfriMakers
      </h3>
      <p className="mt-2 text-sm leading-6 text-[#475467]">
        Un manifeste ouvert pour dynamiser le continent sans barrières à
        l&apos;entrée.
      </p>
      <ol className="mt-4 space-y-3 text-sm leading-6 text-[#475467]">
        <li className="flex gap-2.5">
          <span className="font-bold text-[#FF6154]">1.</span>
          <span>
            <strong className="text-[#0C111D]">
              Publication libre et immédiate :
            </strong>{" "}
            pas de comité de sélection, les créateurs publient en direct.
          </span>
        </li>
        <li className="flex gap-2.5">
          <span className="font-bold text-[#FF6154]">2.</span>
          <span>
            <strong className="text-[#0C111D]">
              Transparence et liens directs :
            </strong>{" "}
            accès au code GitHub, à la démo ou à l&apos;APK.
          </span>
        </li>
        <li className="flex gap-2.5">
          <span className="font-bold text-[#FF6154]">3.</span>
          <span>
            <strong className="text-[#0C111D]">
              Modération communautaire :
            </strong>{" "}
            régulation par signalement et évaluation collaborative.
          </span>
        </li>
      </ol>
    </div>
  );
}