"use client";

import Form from "next/form";
import { useSearchParams } from "next/navigation";

export function AdminSearch({ placeholder, extra }: { placeholder: string; extra?: Record<string, string | undefined> }) {
  const params = useSearchParams();
  return (
    <Form action="" className="w-full sm:w-72" role="search">
      {Object.entries(extra ?? {}).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <input name="q" type="search" defaultValue={params.get("q") ?? ""} placeholder={placeholder} aria-label={placeholder} className="field h-10 min-h-0" />
    </Form>
  );
}
