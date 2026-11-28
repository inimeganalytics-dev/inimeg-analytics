import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { AdminNav, AdminNavLinks } from "@/components/admin/admin-nav";
import { LogoMark } from "@/components/ui/logo";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Panel", template: "%s · Panel Plano" }, robots: { index: false, follow: false } };

async function AdminUser() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <div className="flex items-center gap-3 lg:mt-auto lg:border-t lg:border-line lg:pt-4">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-plan text-sm font-semibold text-white">{user.name[0]}</span>
      <span className="hidden min-w-0 flex-1 lg:block">
        <span className="block truncate text-sm font-semibold">{user.name}</span>
        <span className="block truncate text-xs text-ink-2">{user.email}</span>
      </span>
      <form action={logoutAction}><button className="text-xs font-semibold text-ink-2 hover:text-danger">Salir</button></form>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex flex-1 flex-col bg-[#f7f5f0] lg:flex-row">
      <aside className="sticky top-7 z-30 flex flex-col gap-4 border-b border-line bg-paper px-4 py-3 lg:h-[calc(100dvh-1.75rem)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-4 lg:py-6">
        <div className="flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-2">
            <LogoMark />
            <span className="font-semibold tracking-tight">plano<span className="text-plan">.</span> <span className="label-mono">admin</span></span>
          </Link>
          <Link href="/" className="text-xs font-semibold text-ink-2 hover:text-plan lg:hidden">Ver tienda ↗</Link>
        </div>
        <Suspense fallback={<AdminNavLinks pathname={null} />}>
          <AdminNav />
        </Suspense>
        <Link href="/" className="hidden rounded-xl px-3 py-2 text-sm text-ink-2 hover:bg-paper-2 lg:block">Ver tienda ↗</Link>
        <Suspense fallback={null}>
          <AdminUser />
        </Suspense>
      </aside>
      <main id="contenido" className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
