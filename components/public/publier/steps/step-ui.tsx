import { Lightbulb } from "lucide-react";
import type { ReactNode } from "react";

// Petits composants partagés par les étapes du formulaire de publication.

/* -------------------------------------------------------------------------- */
/*  Petits composants                                                          */
/* -------------------------------------------------------------------------- */

export function SectionHeader({
  title,
  subtitle,
  count,
  max,
  required,
}: {
  title: string;
  subtitle: string;
  /** Avec `max` : affiche un compteur « count/max ». */
  count?: number;
  max?: number;
  required?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">
          {title} {required && <span className="text-primary">*</span>}
        </h2>
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      </div>
      {max !== undefined && (
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
            count ? "bg-primary/10 text-primary" : "bg-gray-100 text-gray-500"
          }`}
        >
          {count ?? 0}/{max}
        </span>
      )}
    </div>
  );
}

export function Counter({ value, max }: { value: number; max: number }) {
  return (
    <span className={`text-[11px] tabular-nums ${value >= max ? "text-primary" : "text-gray-400"}`}>
      {value}/{max}
    </span>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-xs leading-5 text-gray-500">
      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
      <span>{children}</span>
    </p>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-2 text-xs font-medium text-red-600">
      {children}
    </p>
  );
}

export function IconButton({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 ${
        danger ? "hover:text-red-600" : "hover:text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}
