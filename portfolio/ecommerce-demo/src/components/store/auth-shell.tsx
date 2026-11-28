import { ProductArt } from "@/components/art/product-art";

export function AuthShell({ eyebrow, title, children, aside }: { eyebrow: string; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 md:py-20">
      <div className="hidden overflow-hidden rounded-[22px] ring-1 ring-line md:block">
        <ProductArt kind="keyboard" color="#8FA38A" view="plan" className="aspect-[4/5] w-full" title="Plano técnico de un teclado" />
      </div>
      <div className="mx-auto w-full max-w-md">
        <p className="label-mono">{eyebrow}</p>
        <h1 className="mb-8 mt-2 text-4xl font-semibold tracking-tight">{title}</h1>
        {children}
        {aside}
      </div>
    </div>
  );
}
