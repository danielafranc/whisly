import { z } from "zod";
import { emptyToNull, optionalText, optionalUrl } from "@/lib/validation";

/**
 * Lo que se guarda de un deseo. Prioridad y cantidad no se editan desde la
 * UI: quedan con los valores por defecto de la base (y no se pisan al editar).
 */
export const wishSchema = z.object({
  url: optionalUrl,
  title: z.string().trim().min(1, "Ponele un nombre a tu deseo").max(200, "El nombre es muy largo"),
  image_url: optionalUrl,
  price: z.preprocess(
    (value) => {
      const v = emptyToNull(value);
      return typeof v === "string" ? Number(v.replace(",", ".")) : v;
    },
    z.number({ error: "Precio inválido" }).min(0).max(1e11).nullable().optional(),
  ),
  currency: z.preprocess(emptyToNull, z.string().regex(/^[A-Z]{3}$/).nullable().optional()),
  store: optionalText(60),
  notes: optionalText(500),
});

export const wishIdSchema = z.uuid();
