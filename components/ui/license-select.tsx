"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { PublishLicense } from "@/types/publish";
import { PUBLISH_LICENSES } from "@/types/publish";

type Props = {
  id?: string;
  value: PublishLicense | "";
  onChange: (value: PublishLicense | "") => void;
  hasError?: boolean;
};

export function LicenseSelect({ id, value, onChange, hasError }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-4 py-3 text-left text-sm outline-none transition focus:ring-2 ${
          hasError
            ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
            : open
            ? "border-primary ring-2 ring-primary/20"
            : "border-gray-200 focus:border-primary focus:ring-primary/20"
        }`}
      >
        <span className={value ? "font-medium text-gray-900" : "text-gray-400"}>
          {value || "Sélectionnez un modèle de distribution"}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={id}
          className="absolute z-20 mt-2 max-h-72 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white p-1 shadow-lg"
        >
          {PUBLISH_LICENSES.map((lic) => {
            const isSelected = lic === value;
            return (
              <li
                key={lic}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(lic);
                  setOpen(false);
                }}
                className={`flex cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-sm transition hover:bg-orange-50 ${
                  isSelected ? "font-semibold text-primary" : "text-gray-900"
                }`}
              >
                {lic}
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}