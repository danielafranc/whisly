import { renderStoryImage } from "@/lib/og";

/** GET /l/<shareId>/story → PNG 1080x1920 para subir a historias de Instagram */
export async function GET(_req: Request, ctx: RouteContext<"/l/[shareId]/story">) {
  const { shareId } = await ctx.params;
  const image = await renderStoryImage(shareId);
  if (!image) return new Response("No encontrada", { status: 404 });

  image.headers.set("Content-Disposition", `inline; filename="wishlist-${shareId}.png"`);
  image.headers.set("Cache-Control", "public, max-age=300");
  return image;
}
