import { z } from "zod";

// Esquema compartido entre el formulario (cliente) y la API (servidor).
// Los mensajes son claves que la interfaz traduce con el diccionario del idioma activo.
export const projectTypes = ["website", "ecommerce", "webapp", "automation", "consulting", "other"] as const;
export const budgets = ["undefined", "lt1k", "1k-3k", "3k-8k", "gt8k"] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "name").max(120, "tooLong"),
  company: z.string().trim().max(160, "tooLong").optional().default(""),
  email: z.string().trim().max(200, "tooLong").pipe(z.email("email")),
  type: z.enum(projectTypes, "type"),
  budget: z.enum(budgets).optional().default("undefined"),
  message: z.string().trim().min(20, "message").max(4000, "tooLong"),
  consent: z.literal(true, "consent"),
  lang: z.enum(["es", "en"]).optional().default("es"),
  // Honeypot: campo invisible para personas. Si viene con contenido, es un bot.
  website: z.string().max(0).optional().default(""),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;
export type ContactErrorKey = "name" | "email" | "type" | "message" | "consent" | "tooLong";
