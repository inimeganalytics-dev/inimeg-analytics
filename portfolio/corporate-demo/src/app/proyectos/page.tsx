import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { CtaBand } from "@/components/CtaBand";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Proyectos",
  description: "Obras ficticias de Halden: oficinas, viviendas, centros culturales, naves industriales, escuelas y espacio público. Portfolio demostrativo filtrable por tipología.",
  alternates: { canonical: "/proyectos" },
};

export default function ProyectosPage() {
  return (
    <>
      <PageHero
        eyebrow="Proyectos"
        title={
          <>
            Obras <em className="text-oxide">seleccionadas</em>
          </>
        }
        lead="Una selección de proyectos construidos, en obra y en desarrollo. Todas las obras y sus imágenes son ficticias, creadas para esta demostración."
        crumbs={[{ href: "/proyectos", label: "Proyectos" }]}
      />
      <section className="container-x py-14 md:py-20">
        <ProjectsGrid
          items={projects.map((p, i) => ({
            slug: p.slug,
            typology: p.typology,
            node: <ProjectCard project={p} index={i} />,
          }))}
        />
      </section>
      <CtaBand />
    </>
  );
}
