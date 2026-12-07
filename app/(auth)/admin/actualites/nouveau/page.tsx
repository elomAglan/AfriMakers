import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/article-editor";

export const metadata: Metadata = {
  title: "Nouvel article · Rédaction | AfriMakers",
  robots: { index: false },
};

export default function NewArticlePage() {
  return <ArticleEditor />;
}
