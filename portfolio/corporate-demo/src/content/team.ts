// Personas ficticias. Sin fotos: avatares abstractos generados por código.

export type Member = {
  name: string;
  role: string;
  discipline: "Arquitectura" | "Ingeniería" | "Gestión" | "Interiorismo" | "Sustentabilidad";
  office: "Buenos Aires" | "Montevideo";
  bio: string;
  partner?: boolean;
};

export const team: Member[] = [
  {
    name: "Inés Halden",
    role: "Socia fundadora · Directora de diseño",
    discipline: "Arquitectura",
    office: "Buenos Aires",
    bio: "Lidera la dirección de diseño del estudio. Su foco: edificios precisos, construibles y con una idea clara.",
    partner: true,
  },
  {
    name: "Bruno Taddei",
    role: "Socio · Director de ingeniería",
    discipline: "Ingeniería",
    office: "Buenos Aires",
    bio: "Ingeniero civil. Coordina el área de estructuras y la integración temprana entre cálculo y proyecto.",
    partner: true,
  },
  {
    name: "Camila Ferreyra",
    role: "Socia · Directora sede Montevideo",
    discipline: "Arquitectura",
    office: "Montevideo",
    bio: "Dirige la oficina de Montevideo y los proyectos residenciales y urbanos del estudio.",
    partner: true,
  },
  {
    name: "Diego Arrieta",
    role: "Director de obra",
    discipline: "Gestión",
    office: "Buenos Aires",
    bio: "Responsable de dirección técnica y project management. Defiende el proyecto en obra, cada día.",
  },
  {
    name: "Lucía Benítez",
    role: "Líder de interiorismo",
    discipline: "Interiorismo",
    office: "Buenos Aires",
    bio: "Diseña espacios de trabajo a partir de estudios de ocupación y cultura organizacional.",
  },
  {
    name: "Federico Varela",
    role: "Líder BIM",
    discipline: "Arquitectura",
    office: "Montevideo",
    bio: "Coordina modelos federados y estándares de documentación entre disciplinas y oficinas.",
  },
  {
    name: "Valentina Roca",
    role: "Consultora en sustentabilidad",
    discipline: "Sustentabilidad",
    office: "Montevideo",
    bio: "Modela energía, luz natural y ciclo de vida para orientar decisiones de proyecto.",
  },
  {
    name: "Santiago Méndez",
    role: "Ingeniero estructural senior",
    discipline: "Ingeniería",
    office: "Buenos Aires",
    bio: "Especialista en estructuras de acero y madera laminada para naves y grandes luces.",
  },
];

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}
