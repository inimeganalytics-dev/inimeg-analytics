import Link from "next/link";
import { ProductArt } from "@/components/art/product-art";

export default function NotFound() {
  return (
    <main id="contenido" className="mx-auto grid max-w-4xl flex-1 items-center gap-10 px-4 py-20 sm:px-6 md:grid-cols-2">
      <div className="overflow-hidden rounded-[22px] ring-1 ring-line">
        <ProductArt kind="drawer" color="#2B48D6" view="plan" className="aspect-[4/3] w-full" title="Plano de un cajón vacío" />
      </div>
      <div>
        <p className="label-mono">Error 404</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">Este cajón está vacío.</h1>
        <p className="mt-3 text-ink-2">La página que buscás no existe o el producto ya no está disponible.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/catalogo" className="btn btn-primary">Ir a la tienda</Link>
          <Link href="/" className="btn btn-ghost">Inicio</Link>
        </div>
      </div>
    </main>
  );
}
