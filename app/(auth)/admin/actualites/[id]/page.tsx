import { Suspense } from "react";
import type { Metadata } from "next";
import { ArticleEditor } from "@/components/admin/article-editor";

export const metadata: Metadata = {
  title: "Article · Rédaction | AfriMakers",
  robots: { index: false },
};

// Sous cacheComponents, la lecture de params doit rester dans un <Suspense>.
export default function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <EditArticle params={params} />
    </Suspense>
  );
}

async function EditArticle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArticleEditor key={id} id={id} />;
}
