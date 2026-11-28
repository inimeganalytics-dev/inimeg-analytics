import Link from "next/link";
import { ProductArt } from "@/components/art/product-art";
import { formatPrice } from "@/lib/format";
import type { ProductCard as Card } from "@/lib/data/store";

export function Price({ price, compareAt, className = "" }: { price: number; compareAt?: number | null; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-2 tabular-nums ${className}`}>
      <span className="font-semibold">{formatPrice(price)}</span>
      {compareAt ? (
        <>
          <s className="text-sm text-ink-3" aria-label={`Precio anterior ${formatPrice(compareAt)}`}>{formatPrice(compareAt)}</s>
          <span className="rounded-full bg-plan-soft px-2 py-0.5 text-[11px] font-semibold text-plan-dark">−{Math.round((1 - price / compareAt) * 100)}%</span>
        </>
      ) : null}
    </span>
  );
}

export function ProductCard({ product }: { product: Card }) {
  const color = product.colors[0]?.hex ?? "#2E2F2C";
  const soldOut = product.totalStock === 0;
  return (
    <article className="group relative flex flex-col">
      <Link href={`/producto/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-paper-2" aria-label={product.name}>
        <ProductArt kind={product.art} color={color} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.035]" title={product.name} />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {soldOut ? (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-semibold text-paper">Agotado</span>
          ) : product.totalStock <= 5 ? (
            <span className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-warn">Últimas unidades</span>
          ) : null}
          {product.compareAtPrice && !soldOut ? <span className="rounded-full bg-plan px-2.5 py-1 text-[11px] font-semibold text-white">Oferta</span> : null}
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="label-mono">{product.categoryName ?? "Plano"}</p>
          <h3 className="mt-1 truncate font-semibold tracking-tight">
            <Link href={`/producto/${product.slug}`} className="after:absolute after:inset-0 hover:text-plan">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm text-ink-2">{product.tagline}</p>
        </div>
        <ul className="mt-5 flex shrink-0 -space-x-1" aria-label={`Colores: ${product.colors.map((c) => c.name).join(", ")}`}>
          {product.colors.slice(0, 4).map((c) => (
            <li key={c.name} className="h-4 w-4 rounded-full ring-2 ring-paper" style={{ background: c.hex }} title={c.name} />
          ))}
        </ul>
      </div>
      <Price price={product.price} compareAt={product.compareAtPrice} className="mt-2" />
    </article>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Cargando productos">
      {Array.from({ length: count }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/3] rounded-[var(--radius-card)]" />
          <div className="skeleton mt-3 h-3 w-16" />
          <div className="skeleton mt-2 h-4 w-3/4" />
          <div className="skeleton mt-2 h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}
