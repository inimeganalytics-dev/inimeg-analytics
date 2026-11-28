export const btn = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnBrand = `${btn} bg-brand text-white hover:brightness-110`;
export const btnInk = `${btn} bg-ink text-white hover:bg-ink/85`;
export const btnGhost = `${btn} border border-line bg-white text-ink hover:bg-bg`;
export const card = "rounded-2xl border border-line bg-white";
export function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([String.fromCharCode(0xfeff) + text], { type: "text/csv;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
