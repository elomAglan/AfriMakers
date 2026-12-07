import type { Metadata } from "next";
import { NewsDashboard } from "@/components/admin/news-dashboard";

export const metadata: Metadata = {
  title: "Rédaction · Actualités | AfriMakers",
  robots: { index: false },
};

export default function AdminNewsPage() {
  return <NewsDashboard />;
}
