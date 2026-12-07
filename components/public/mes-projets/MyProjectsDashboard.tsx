"use client";

import { useMemo, useState } from "react";
import { toast } from "react-hot-toast";
import { projectsApi, tokenStore } from "@/lib/api";
import type { MyProject } from "@/types/project";
import { MyProjectsHeader } from "./MyProjectsHeader";
import { MyProjectsToolbar, type SortOption, type FilterOption } from "./MyProjectsToolbar";
import { MyProjectRow } from "./MyProjectRow";
import { MyProjectsPagination } from "./MyProjectsPagination";
import { MyProjectsTip } from "./MyProjectsTip";
import { MyProjectsEmpty } from "./MyProjectsEmpty";

type Props = { projects: MyProject[] };

export function MyProjectsDashboard({ projects: initial }: Props) {
  const [projects, setProjects] = useState<MyProject[]>(initial);
  const [filter, setFilter] = useState<FilterOption>("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("recent");
  const [view, setView] = useState<"list" | "grid">("list");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  const counts = useMemo(
    () => ({
      all: projects.length,
      published: projects.filter((p) => p.status === "published").length,
      draft: projects.filter((p) => p.status === "draft").length,
      archived: projects.filter((p) => p.status === "archived").length,
    }),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    let list = projects.filter((p) => {
      const matchFilter = filter === "all" || p.status === filter;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchFilter && matchSearch;
    });

    if (sort === "recent") {
      list = [...list].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } else if (sort === "popular") {
      list = [...list].sort((a, b) => b.votes - a.votes);
    } else if (sort === "az") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [projects, filter, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);
  const from = filtered.length === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, filtered.length);

  async function handleDelete(project: MyProject) {
    if (!confirm(`Supprimer le brouillon « ${project.name} » ? Cette action est irréversible.`)) return;
    const token = tokenStore.get();
    if (!token) return;
    try {
      await projectsApi.remove(token, project.id);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
      toast.success("Brouillon supprimé.");
    } catch {
      toast.error("Impossible de supprimer ce projet.");
    }
  }

  return (
    <div>
      <MyProjectsHeader projects={projects} />

      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <MyProjectsToolbar
          filter={filter}
          onFilterChange={(v) => {
            setFilter(v);
            setPage(1);
          }}
          search={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          sort={sort}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
          counts={counts}
        />

        {filtered.length === 0 ? (
          <MyProjectsEmpty />
        ) : view === "list" ? (
          <div className="mt-2">
            {paginated.map((p) => (
              <MyProjectRow key={p.slug} project={p} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          // Vue grille : réutilise simplement les lignes en 2 colonnes
          <div className="mt-2 grid gap-x-6 md:grid-cols-2">
            {paginated.map((p) => (
              <MyProjectRow key={p.slug} project={p} onDelete={handleDelete} />
            ))}
          </div>
        )}

        <MyProjectsPagination
          page={page}
          totalPages={totalPages}
          total={filtered.length}
          from={from}
          to={to}
          perPage={perPage}
          onPageChange={setPage}
          onPerPageChange={(n) => {
            setPerPage(n);
            setPage(1);
          }}
        />
      </div>

      <MyProjectsTip />
    </div>
  );
}