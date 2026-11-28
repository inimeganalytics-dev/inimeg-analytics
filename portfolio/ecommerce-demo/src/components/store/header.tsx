import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { getCategories } from "@/lib/data/store";
import { Logo } from "@/components/ui/logo";
import { CartButton } from "./cart-button";
import { MobileMenu } from "./mobile-menu";
import { SearchBox } from "./search-box";

async function CategoryNav() {
  const cats = await getCategories();
  return (
    <>
      {cats.slice(0, 6).map((c) => (
        <Link key={c.id} href={`/categoria/${c.slug}`} className="rounded-full px-3 py-1.5 text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink">
          {c.name}
        </Link>
      ))}
    </>
  );
}

async function MobileNav() {
  const [cats, user] = await Promise.all([getCategories(), getCurrentUser()]);
  return <MobileMenu categories={cats.map((c) => ({ slug: c.slug, name: c.name }))} user={user ? { name: user.name, admin: user.role === "admin" } : null} />;
}

async function AccountLink() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <Link href="/ingresar" className="hidden rounded-full px-3 py-2 text-sm font-medium hover:bg-paper-2 md:inline-flex">
        Ingresar
      </Link>
    );
  }
  return (
    <span className="hidden items-center gap-1 md:inline-flex">
      {user.role === "admin" && (
        <Link href="/admin" className="rounded-full bg-plan-soft px-3 py-2 text-sm font-semibold text-plan-dark hover:bg-plan hover:text-white">
          Panel
        </Link>
      )}
      <Link href="/cuenta" className="rounded-full px-3 py-2 text-sm font-medium hover:bg-paper-2" title={user.email}>
        Mi cuenta
      </Link>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-7 z-40 border-b border-line/80 bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Suspense fallback={<span className="h-10 w-10 md:hidden" />}>
          <MobileNav />
        </Suspense>
        <Link href="/" aria-label="Plano — inicio" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Categorías" className="ml-4 hidden items-center text-sm lg:flex">
          <Link href="/catalogo" className="rounded-full px-3 py-1.5 font-semibold hover:bg-paper-2">
            Tienda
          </Link>
          <Suspense fallback={<span className="skeleton ml-2 h-5 w-80" />}>
            <CategoryNav />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <Suspense fallback={<span className="hidden h-10 w-44 md:block" />}>
            <SearchBox />
          </Suspense>
          <Suspense fallback={null}>
            <AccountLink />
          </Suspense>
          <CartButton />
        </div>
      </div>
    </header>
  );
}
