// app/(public)/projets/[slug]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Project, ProjectDetail } from "@/types/project";
import type { ApiProductCard } from "@/lib/api";
import { cardToProject, colorFor, initialsOf, toCategory } from "@/lib/projects";

/** Catégorie connue normalisée (« Agritech » → « AgriTech »), sinon le texte libre. */
function toCategoryOrRaw(c: string) {
  const known = toCategory(c);
  return known === "Autre" ? c : known;
}
import { countryByCode } from "@/lib/african-countries";
import { ProjectHeader } from "@/components/public/projets/detail/ProjectHeader";
import { ProjectSections } from "@/components/public/projets/detail/ProjectSections";
import { safeHttpUrl } from "@/lib/safe-url";
import { ProjectSidebar } from "@/components/public/projets/detail/ProjectSidebar";

// Mode dynamique : supporte les slugs créés via l'API (pas seulement les statiques).
// Sous cacheComponents, la lecture de params et le fetch non mis en cache
// doivent rester dans un <Suspense> : la page rend tout de suite un squelette,
// puis le contenu du projet est streamé. generateMetadata, lui, est streamé
// automatiquement puisque la page contient du contenu dynamique.

// SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  try {
    const res = await fetch(`${base}/v1/products/${slug}`, { cache: "no-store" });
    if (res.ok) {
      const p = await res.json();
      return {
        title: `${p.Name || slug} — AfriMakers`,
        description: p.Tagline || "",
        openGraph: {
          title: p.Name || slug,
          description: p.Tagline || "",
          type: "website",
        },
      };
    }
  } catch {
    // ignore
  }
  return { title: "Projet introuvable | AfriMakers" };
}

/** Produit tel que renvoyé par GET /v1/products/{slug} (noms de champs Go). */
type ApiProduct = {
  Slug: string;
  Name: string;
  Tagline: string;
  DescriptionMD: string;
  WebsiteURL: string;
  LogoURL: string;
  DemoURL: string;
  CountryCode: string;
  Status: string;
  DocsURL?: string;
  GithubURL?: string;
  Category?: string;
  Features?: { title: string; description: string }[] | null;
  TechStack?: { name: string; category: string }[] | null;
  TeamMembers?: { name: string; role: string }[] | null;
  License?: string;
  LaunchID?: string;
  Votes?: number;
  CommentsCount?: number;
  Creator?: { handle: string; displayName: string; city?: string };
};

function mapApiToProjectDetail(p: ApiProduct): ProjectDetail {
  const team = (p.TeamMembers ?? []).map((m, i) => ({
    name: m.name,
    role: m.role,
    initials: initialsOf(m.name),
    color: colorFor(`${m.name}-${i}`),
  }));
  const creator = p.Creator?.displayName || team[0]?.name || "Créateur";
  return {
    slug: p.Slug,
    name: p.Name,
    // Phrase courte (en-tête, cartes) ; le texte long va dans longDescription.
    description: p.Tagline || "",
    badge: p.Status === "live" ? "Live" : undefined,
    // Catégorie libre possible (« Autre » précisé) : affichée telle quelle.
    category: (p.Category ? toCategoryOrRaw(p.Category) : "Autre") as ProjectDetail["category"],
    tags: (p.TechStack ?? []).slice(0, 3).map((t) => t.name),
    creator,
    initials: initialsOf(p.Name),
    city: p.Creator?.city ?? "",
    // Nom du pays (le header et la colonne de droite affichent nom + drapeau).
    country: countryByCode(p.CountryCode)?.name ?? "",
    votes: p.Votes ?? 0,
    comments: p.CommentsCount ?? 0,
    launchId: p.LaunchID || undefined,
    license: p.License || undefined,
    color: colorFor(p.Slug),
    featured: false,
    longDescription: p.DescriptionMD || p.Tagline || "",
    features: p.Features ?? [],
    techStack: (p.TechStack ?? []).map((t) => ({
      name: t.name,
      category: t.category && t.category !== "Autre" ? t.category : "Autres outils",
    })),
    links: {
      // Liens saisis par le créateur : seuls les http(s) valides sont gardés.
      website: safeHttpUrl(p.WebsiteURL),
      github: safeHttpUrl(p.GithubURL),
      docs: safeHttpUrl(p.DocsURL),
      demo: safeHttpUrl(p.DemoURL),
    },
    team: team.length ? team : [{ name: creator, role: "Créateur", initials: initialsOf(creator), color: colorFor(creator) }],
    milestones: [],
    stats: [],
    coverImageUrl: p.LogoURL || undefined,
    subtitle: p.Tagline || "",
    status: p.Status || "draft",
  } as ProjectDetail;
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
      <Suspense fallback={<ProjectDetailSkeleton />}>
        <ProjectDetailContent params={params} />
      </Suspense>
    </main>
  );
}

function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement du projet" className="animate-pulse">
      <div className="mb-6 h-3 w-48 rounded bg-gray-200" />
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-2xl bg-gray-200" />
        <div className="flex-1 space-y-2">
          <div className="h-6 w-1/3 rounded bg-gray-200" />
          <div className="h-4 w-1/2 rounded bg-gray-100" />
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="aspect-video rounded-2xl bg-gray-100" />
        <div className="h-64 rounded-2xl bg-gray-100" />
      </div>
    </div>
  );
}

async function ProjectDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

  let project: ProjectDetail | null = null;
  let others: Project[] = [];

  // Le projet et le catalogue (pour « projets similaires ») en parallèle.
  const [productRes, listRes] = await Promise.allSettled([
    fetch(`${base}/v1/products/${slug}`, { cache: "no-store" }),
    fetch(`${base}/v1/products?limit=100`, { cache: "no-store" }),
  ]);
  if (productRes.status === "fulfilled" && productRes.value.ok) {
    project = mapApiToProjectDetail((await productRes.value.json()) as ApiProduct);
  }
  if (listRes.status === "fulfilled" && listRes.value.ok) {
    const body = (await listRes.value.json()) as { items: ApiProductCard[] };
    others = body.items.filter((c) => c.slug !== slug).map(cardToProject);
  }

  if (!project) notFound();

  return (
    <>
      {/* Fil d'Ariane */}
      <nav aria-label="Fil d'Ariane" className="mb-6 flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">
          Accueil
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/projets" className="hover:text-gray-900">
          Projets
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-gray-900">{project.name}</span>
      </nav>

      {/* Header (titre, badge, auteur, actions) */}
      <ProjectHeader project={project} detail={project} />

      {/* Layout 2 colonnes */}
      {/* min-w-0 : sans lui, la barre de sections (défilable) élargit la
          colonne et fait déborder toute la page sur mobile. */}
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <ProjectSections project={project} />
        </div>
        <ProjectSidebar project={project} others={others} />
      </div>
    </>
  );
}