// Contenido ficticio. Halden es una empresa inventada para un proyecto
// demostrativo de INIMEG ANALYTICS. Datos de contacto con dominio .example.

export const site = {
  name: "Halden",
  legalName: "Halden — Arquitectura e Ingeniería",
  tagline: "Arquitectura e Ingeniería",
  description:
    "Estudio ficticio de arquitectura e ingeniería con sedes en Buenos Aires y Montevideo. Proyecto, estructura y dirección de obra bajo un mismo equipo. Sitio demostrativo de INIMEG ANALYTICS.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001",
  studioUrl: process.env.NEXT_PUBLIC_STUDIO_URL ?? "http://localhost:3000",
  email: "proyectos@halden.example",
  phone: "+54 11 0000 0000",
  founded: 2011,
  offices: [
    {
      city: "Buenos Aires",
      country: "Argentina",
      area: "Palermo Hollywood",
      address: "Dirección ficticia, C1414 CABA",
      hours: "Lun a vie · 9 a 18 h",
      coords: "34°35′S 58°26′O",
    },
    {
      city: "Montevideo",
      country: "Uruguay",
      area: "Ciudad Vieja",
      address: "Dirección ficticia, 11000 Montevideo",
      hours: "Lun a vie · 9 a 18 h",
      coords: "34°54′S 56°12′O",
    },
  ],
  stats: [
    { value: "15", label: "años de práctica" },
    { value: "120+", label: "obras proyectadas" },
    { value: "410.000", label: "m² construidos" },
    { value: "38", label: "profesionales" },
  ],
  nav: [
    { href: "/estudio", label: "Estudio" },
    { href: "/servicios", label: "Servicios" },
    { href: "/proyectos", label: "Proyectos" },
    { href: "/equipo", label: "Equipo" },
    { href: "/contacto", label: "Contacto" },
  ],
} as const;

export const projectTypes = [
  { value: "corporativo", label: "Corporativo / oficinas" },
  { value: "residencial", label: "Residencial" },
  { value: "industrial", label: "Industrial / logística" },
  { value: "cultural", label: "Cultural / institucional" },
  { value: "educacion", label: "Educación" },
  { value: "urbano", label: "Urbano / espacio público" },
  { value: "interiorismo", label: "Interiorismo corporativo" },
  { value: "otro", label: "Otro" },
] as const;

export const budgetRanges = [
  { value: "", label: "Prefiero no indicarlo" },
  { value: "<500", label: "Menos de 500 m²" },
  { value: "500-2000", label: "500 a 2.000 m²" },
  { value: "2000-10000", label: "2.000 a 10.000 m²" },
  { value: ">10000", label: "Más de 10.000 m²" },
] as const;
