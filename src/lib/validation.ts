import { z } from "zod";

export const emptyToNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);

export const optionalText = (max: number) =>
  z.preprocess(emptyToNull, z.string().trim().max(max).nullable().optional());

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

export function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Revisá los datos";
}
