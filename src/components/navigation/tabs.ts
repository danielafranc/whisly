import { GiftIcon, GridIcon, PersonIcon } from "@/components/ui/icons";

/** Pestañas de la app logueada (orden de izquierda a derecha). */
export const TABS = [
  {
    href: "/dashboard",
    label: "Mis deseos",
    icon: GridIcon,
    isActive: (pathname: string) => pathname === "/dashboard",
  },
  {
    href: "/dashboard/gifts",
    label: "Regalos",
    icon: GiftIcon,
    isActive: (pathname: string) => pathname.startsWith("/dashboard/gifts"),
  },
  {
    href: "/dashboard/profile",
    label: "Perfil",
    icon: PersonIcon,
    isActive: (pathname: string) => pathname.startsWith("/dashboard/profile"),
  },
] as const;
