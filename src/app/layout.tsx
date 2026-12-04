import type { Metadata, Viewport } from "next";
import { APP_NAME, env } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: {
    default: `${APP_NAME} — Tu wishlist de cualquier tienda`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Guardá productos de Amazon, Mercado Libre o cualquier tienda en una wishlist y compartila con un link.",
  openGraph: { siteName: APP_NAME, type: "website", locale: "es_AR" },
  // Se puede "Agregar a pantalla de inicio" en iPhone y abre como app
  appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f4f2f7",
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
