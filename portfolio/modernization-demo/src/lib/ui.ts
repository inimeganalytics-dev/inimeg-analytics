export const btn = "inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-ember text-white hover:bg-ember/90`;
export const btnInk = `${btn} bg-ink text-white hover:bg-ink/90`;
export const btnGhost = `${btn} border border-line bg-white hover:bg-bg`;
export const card = "rounded-lg border border-line bg-white";
const PALETTE = ["#EA580C", "#0EA5E9", "#8B5CF6", "#10B981", "#F59E0B", "#E11D48", "#14B8A6", "#6366F1", "#84CC16", "#D946EF", "#F97316", "#06B6D4"];
export const orderColor = (n: number) => PALETTE[n % PALETTE.length];
export function saveBlob(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
