import { z } from "zod";
import { USERNAME_RE } from "@/lib/format";
import { optionalText } from "@/lib/validation";

const displayName = z.string().trim().min(1, "Poné tu nombre").max(60, "Nombre demasiado largo");

/** Alta de perfil (onboarding): nombre visible + @usuario único. */
export const createProfileSchema = z.object({
  display_name: displayName,
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(USERNAME_RE, "Usá de 3 a 30 caracteres: letras, números, punto o guion bajo"),
});

/** Edición de perfil. La bio es opcional: si no viene en el form, no se toca. */
export const updateProfileSchema = z.object({
  display_name: displayName,
  bio: optionalText(160),
});
