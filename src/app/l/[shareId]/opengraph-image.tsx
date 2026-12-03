import { renderOgImage } from "@/lib/og";

export const alt = "Vista previa de la wishlist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  return renderOgImage(shareId);
}
