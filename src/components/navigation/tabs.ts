import { GiftIcon, PersonIcon } from "@/components/ui/icons";

/** Pestañas de la app logueada (orden de izquierda a derecha). */
export const TABS = [
  {
    href: "/dashboard",
    label: "Mis deseos",
    icon: GiftIcon,
    isActive: (pathname: string) => pathname === "/dashboard",
  },
  {
    href: "/dashboard/profile",
    label: "Perfil",
    icon: PersonIcon,
    isActive: (pathname: string) => pathname.startsWith("/dashboard/profile"),
  },
] as const;
