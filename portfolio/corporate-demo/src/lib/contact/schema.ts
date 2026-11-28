import { z } from "zod";
import { budgetRanges, projectTypes } from "@/content/site";

const typeValues = projectTypes.map((t) => t.value) as [string, ...string[]];
const budgetValues = budgetRanges.map((b) => b.value) as [string, ...string[]];

/** Esquema compartido entre el formulario (cliente) y la API (servidor). */
export const contactSchema = z.object({
  name: z.string({ error: "Ingrese su nombre." }).trim().min(2, "Ingrese su nombre (mínimo 2 caracteres).").max(80, "Máximo 80 caracteres."),
  company: z.string({ error: "Ingrese el nombre de la empresa u organización." }).trim().min(2, "Ingrese el nombre de la empresa u organización.").max(100, "Máximo 100 caracteres."),
  email: z.string({ error: "Ingrese un correo electrónico válido." }).trim().max(120, "Máximo 120 caracteres.").pipe(z.email("Ingrese un correo electrónico válido.")),
  phone: z
    .string()
    .trim()
    .max(30, "Máximo 30 caracteres.")
    .refine((v) => v === "" || /^[+()\d\s.-]{6,30}$/.test(v), "Ingrese un teléfono válido (solo números, espacios, +, -, paréntesis).")
    .optional()
    .default(""),
  projectType: z.enum(typeValues, { error: "Seleccione un tipo de proyecto." }),
  size: z.enum(budgetValues).optional().default(""),
  message: z.string({ error: "Cuéntenos sobre el proyecto." }).trim().min(20, "Cuéntenos un poco más (mínimo 20 caracteres).").max(2000, "Máximo 2.000 caracteres."),
  consent: z.literal(true, { error: "Debe aceptar que lo contactemos para responder la consulta." }),
  // honeypot: debe quedar vacío
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

export function flattenErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ContactInput;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
