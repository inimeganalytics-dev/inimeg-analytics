export const SITE = {
  name: "Plano — Desk Goods",
  short: "Plano",
  description: "Objetos y accesorios para un escritorio ordenado: desk mats, soportes, teclados, iluminación y gestión de cables. Tienda demostrativa desarrollada por INIMEG ANALYTICS.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3002").replace(/\/$/, ""),
  studioUrl: (process.env.NEXT_PUBLIC_STUDIO_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};
