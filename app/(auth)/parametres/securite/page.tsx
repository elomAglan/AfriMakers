import type { Metadata } from "next";
import SecuritySettings from "./security-settings";

export const metadata: Metadata = {
  title: "Sécurité | AfriMakers",
};

export default function SecuritePage() {
  return <SecuritySettings />;
}
