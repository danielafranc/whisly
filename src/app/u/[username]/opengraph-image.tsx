import { findPublicShareId, getPublicProfile } from "@/features/shared-list/data/shared-wishlist";
import { renderOgImage } from "@/lib/og";
import { createAnonClient } from "@/lib/supabase/anon";

export const alt = "Vista previa de la wishlist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Vista previa del link del perfil (es el que se comparte en WhatsApp, bio…). */
export default async function Image({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  // Sin sesión: la imagen muestra exactamente lo que ve un invitado
  const supabase = createAnonClient();
  const profile = await getPublicProfile(supabase, username);
  const shareId = profile ? await findPublicShareId(supabase, profile.id) : null;
  return renderOgImage(shareId ?? "");
}
