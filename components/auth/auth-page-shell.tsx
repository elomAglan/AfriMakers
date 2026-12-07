import type { ReactNode } from "react";
import BrandLogo from "@/components/public/brand-logo";

/** Cadre centré des pages mot de passe oublié / réinitialisation / sécurité. */
export default function AuthPageShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="mx-auto flex w-full max-w-[460px] flex-col px-4 py-12 sm:py-16">
      <div className="flex justify-center">
        <BrandLogo iconSize={40} useWordmarkFont />
      </div>
      <h1 className="mt-6 text-center text-[26px] font-extrabold leading-tight tracking-tight text-foreground">
        {title}
      </h1>
      {description && <p className="mt-3 text-center text-[15px] leading-6 text-secondary">{description}</p>}
      <div className="mt-8 rounded-2xl border border-border bg-white p-6 text-[15px] shadow-[0_12px_32px_-16px_rgba(12,17,29,0.18)]">
        {children}
      </div>
      {footer && <div className="mt-6 text-center text-sm text-secondary">{footer}</div>}
    </main>
  );
}

/** Bandeau d'erreur des formulaires d'authentification. */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
      {children}
    </p>
  );
}

/** Bandeau de succès. */
export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] px-4 py-3 text-sm text-[#067647]">
      {children}
    </p>
  );
}
