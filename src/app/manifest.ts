import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/env";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: "Tu wishlist de cualquier tienda, en un solo link.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f4f2f7",
    theme_color: "#f4f2f7",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
