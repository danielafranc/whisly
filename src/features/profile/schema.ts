import { z } from "zod";
import { USERNAME_RE } from "@/lib/format";
import { optionalText } from "@/lib/validation";

const displayName = z.string().trim().min(1, "Poné tu nombre").max(60, "Nombre demasiado largo");

export const createProfileSchema = z.object({
  display_name: displayName,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_RE, "Usá de 3 a 30 caracteres: letras, números, punto o guion bajo"),
});

/** bio is optional: when the form doesn't send it, the stored value is left alone. */
export const updateProfileSchema = z.object({
  display_name: displayName,
  bio: optionalText(160),
});
