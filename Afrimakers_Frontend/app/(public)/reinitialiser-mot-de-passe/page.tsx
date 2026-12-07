import { Suspense } from "react";
import type { Metadata } from "next";
import ResetPasswordForm from "./reset-password-form";

export const metadata: Metadata = {
  title: "Nouveau mot de passe | AfriMakers",
};

// Le formulaire lit ?token= : sous cacheComponents, il doit rester dans un <Suspense>.
export default function ReinitialiserMotDePassePage() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
