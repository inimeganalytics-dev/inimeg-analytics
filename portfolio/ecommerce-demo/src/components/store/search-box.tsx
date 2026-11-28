"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";

export function SearchBox({ className = "hidden md:block" }: { className?: string }) {
  const params = useSearchParams();
  return (
    <Form action="/catalogo" className={className} role="search">
      <label className="relative block">
        <span className="sr-only">Buscar productos</span>
        <svg viewBox="0 0 20 20" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden>
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <input
          name="q"
          type="search"
          defaultValue={params.get("q") ?? ""}
          key={params.get("q") ?? ""}
          placeholder="Buscar mats, lámparas…"
          maxLength={60}
          className="h-10 w-44 rounded-full border border-line bg-white/70 pl-9 pr-3 text-sm transition-[width,border-color] focus:w-60 focus:border-plan focus:outline-none lg:w-52"
        />
      </label>
    </Form>
  );
}
