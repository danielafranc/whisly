"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GiftIcon, GridIcon, PersonIcon, Plus } from "./icons";

const TABS = [
  { href: "/dashboard", label: "Listas", icon: GridIcon, match: (p: string) => p === "/dashboard" || p.startsWith("/dashboard/lists") },
  { href: "/dashboard/gifts", label: "Regalos", icon: GiftIcon, match: (p: string) => p.startsWith("/dashboard/gifts") },
  { href: "/dashboard/profile", label: "Perfil", icon: PersonIcon, match: (p: string) => p.startsWith("/dashboard/profile") },
];

export const ADD_ITEM_EVENT = "wishly:add-item";
export const NEW_LIST_EVENT = "wishly:new-list";

/**
 * Tab bar flotante de iOS 26: cápsula de vidrio centrada, separada de los
 * bordes, y una "isla" circular a la derecha para la acción principal
 * (agregar producto dentro de una lista, o crear lista en el resto).
 */
export function TabBar() {
  const pathname = usePathname();
  const router = useRouter();
  const inList = pathname.startsWith("/dashboard/lists/");

  function onAdd() {
    if (inList) window.dispatchEvent(new Event(ADD_ITEM_EVENT));
    else if (pathname === "/dashboard") window.dispatchEvent(new Event(NEW_LIST_EVENT));
    else router.push("/dashboard?new=1");
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-end justify-center gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      aria-label="Navegación principal"
    >
      <div className="glass flex h-[62px] items-center gap-1 rounded-full p-1.5">
        {TABS.map(({ href, label, icon: Icon, match }) => {
          const active = match(pathname);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex h-full w-[76px] flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium transition-all duration-300 active:scale-95 ${
                active ? "bg-rose-soft/90 text-rose" : "text-ink"
              }`}
            >
              <Icon size={23} strokeWidth={active ? 2.3 : 1.9} />
              {label}
            </Link>
          );
        })}
      </div>
      <button
        onClick={onAdd}
        className="glass flex h-[62px] w-[62px] items-center justify-center rounded-full text-rose transition-transform duration-300 ease-[var(--ease-spring)] active:scale-90"
        aria-label={inList ? "Agregar producto" : "Nueva lista"}
      >
        <Plus size={28} strokeWidth={2.4} />
      </button>
    </nav>
  );
}
