import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function LoadMore() {
  return (
    <div className="text-center">
      <Link
        href="/projets"
        className="inline-flex items-center gap-2 rounded-xl border border-[#EAECF0] bg-white px-5 py-3 text-sm font-semibold shadow-sm hover:border-[#FF6154] hover:text-[#FF6154]"
      >
        <RefreshCw size={15} /> Charger plus de projets africains
      </Link>
    </div>
  );
}