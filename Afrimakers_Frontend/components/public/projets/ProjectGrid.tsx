// components/public/projets/ProjectGrid.tsx
import { Project } from '@/lib/data';
import { ProjectCard } from './ProjectCard';

interface ProjectGridProps {
  projects: Project[];   // ✅ la prop est bien déclarée
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.slug} project={p} />
      ))}
    </div>
  );
}