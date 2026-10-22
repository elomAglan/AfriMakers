// app/(public)/projets/[slug]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { projects, projectDetails, type ProjectDetail } from "@/lib/data";
import { ProjectHeader } from "@/components/public/projets/detail/ProjectHeader";
import { ProjectHero } from "@/components/public/projets/detail/ProjectHero";
import { ProjectTabs } from "@/components/public/projets/detail/ProjectTabs";
import { ProjectSidebar } from "@/components/public/projets/detail/ProjectSidebar";

// Génère les routes statiques à la compilation
export async function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

// SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  if (!project) return { title: "Projet introuvable | AfriMakers" };

  return {
    title: `${project.name} — AfriMakers`,
    description: project.description,
    openGraph: {
      title: project.name,
      description: project.description,
      type: "website",
    },
  };
}

function getProjectDetail(slug: string): ProjectDetail | null {
  const base = projects.find((p) => p.slug === slug);
  if (!base) return null;

  const detail = projectDetails[slug];
  if (detail) return { ...base, ...detail };

  // Fallback : génère un détail minimal à partir du projet de base
  return {
    ...base,
    longDescription: base.description,
    features: [],
    techStack: base.tags.map((t) => ({ name: t, category: "Technologie" })),
    links: {},
    team: [{ name: base.creator, role: "Créateur", initials: base.initials, color: base.color }],
    milestones: [],
    stats: [
      { label: "Votes", value: String(base.votes) },
      { label: "Commentaires", value: String(base.comments) },
    ],
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectDetail(slug);

  if (!project) notFound();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">Accueil</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/projets" className="hover:text-gray-900">Projets</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-gray-900">{project.name}</span>
      </nav>

      {/* Header (titre, badge, auteur, actions) */}
      <ProjectHeader project={project} detail={project} />

      {/* Layout 2 colonnes */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <ProjectHero project={project} />
          <ProjectTabs project={project} />
        </div>
        <ProjectSidebar project={project} />
      </div>
    </main>
  );
}