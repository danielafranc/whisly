import { z } from "zod";

/* Helpers de Zod compartidos por los esquemas de las Server Actions. */

/** Los campos vacíos de un formulario llegan como "": se guardan como null. */
export const emptyToNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);

/** Texto opcional con largo máximo. */
export const optionalText = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable().optional());

/** URL http(s) opcional. */
export const optionalUrl = z.preprocess(
  emptyToNull,
  z
    .string()
    .trim()
    .max(2000)
    .regex(/^https?:\/\//i, "El link tiene que empezar con http:// o https://")
    .nullable()
    .optional(),
);

/** Primer mensaje de error, para mostrar uno solo en la UI. */
export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisá los datos";
}
