import Link from "next/link";
import { getDictionary } from "@/content";
import { Isotype } from "@/components/Logo";

// Se muestra para slugs inexistentes dentro de /es o /en. Texto bilingüe porque
// not-found no recibe el parámetro de idioma.
export default function NotFound() {
  const es = getDictionary("es").notFound;
  const en = getDictionary("en").notFound;
  return (
    <section className="wrap flex min-h-[60vh] flex-col justify-center py-24">
      <Isotype size={48} />
      <p className="label mt-10 text-mute-600">Error 404</p>
      <h1 className="h-section mt-4">{es.title}</h1>
      <p className="mt-2 text-xl text-mute-600">{en.title}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/es" className="btn btn-primary">{es.back}</Link>
        <Link href="/en" className="btn btn-ghost">{en.back}</Link>
      </div>
    </section>
  );
}
