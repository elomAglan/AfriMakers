"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { useAuth, type AuthView } from "./auth-provider";

type AuthTriggerProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  view?: AuthView;
};

export default function AuthTrigger({
  children,
  view = "signup",
  className,
  onClick,
  ...props
}: AuthTriggerProps) {
  const { openAuth } = useAuth();

  return (
    <button
      type="button"
      {...props}
      className={className}
      onClick={(event) => {
        onClick?.(event);
        openAuth(view);
      }}
    >
      {children}
    </button>
  );
}
