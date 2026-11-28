import Link from "next/link";
import { Render } from "./Render";
import { formatArea, typologyLabel, type Project } from "@/content/projects";

export function ProjectCard({ project, index, size = "md" }: { project: Project; index?: number; size?: "md" | "lg" }) {
  return (
    <Link href={`/proyectos/${project.slug}`} className="group block" aria-label={`${project.name}, ${typologyLabel(project.typology)}, ${project.location}`}>
      <div className={`relative overflow-hidden bg-paper-2 ${size === "lg" ? "aspect-[4/3]" : "aspect-[3/2]"}`}>
        <Render
          kind={project.render}
          palette={project.palette}
          seed={project.slug}
          title={`Render ilustrativo de ${project.name}`}
          label={project.name.toUpperCase()}
          className="render-zoom absolute inset-0 h-full w-full"
          annotate="minimal"
        />
        <span className="absolute left-4 top-4 bg-paper/90 px-2.5 py-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink">
          {typologyLabel(project.typology)}
        </span>
        {project.status !== "Construido" && (
          <span className="absolute right-4 top-4 bg-ink px-2.5 py-1 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-paper">
            {project.status}
          </span>
        )}
      </div>
      <div className="mt-5 flex items-start justify-between gap-6 border-t border-line pt-4">
        <div>
          <h3 className="text-xl font-medium tracking-tight transition-colors group-hover:text-oxide md:text-2xl">{project.name}</h3>
          <p className="mt-1 text-sm text-stone">
            {project.location} · {project.year} · {formatArea(project.area)}
          </p>
        </div>
        {index !== undefined && <span className="eyebrow pt-1.5">{String(index + 1).padStart(2, "0")}</span>}
      </div>
    </Link>
  );
}
