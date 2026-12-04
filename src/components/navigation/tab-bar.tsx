"use client";

import { usePathname } from "next/navigation";
import { TabBarLink } from "./tab-bar-link";
import { TABS } from "./tabs";

/**
 * Tab bar flotante: cápsula oscura con las pestañas y, al lado, una "isla"
 * para la acción principal (la recibe por `action`, así la navegación no
 * conoce la lógica de agregar deseos).
 * Lee la URL para marcar la pestaña activa: debe ir dentro de <Suspense>.
 */
export function TabBar({ action }: { action?: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      {/* Fundido para que el contenido no choque con la barra */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-[150px] bg-linear-to-b from-pearl/0 to-pearl/90 to-70%"
      />
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-xl gap-2.5 px-5 pb-[max(28px,env(safe-area-inset-bottom))]"
      >
        <div className="glass-night flex h-16 flex-1 items-center justify-around rounded-full p-1.5">
          {TABS.map((tab) => (
            <TabBarLink key={tab.href} href={tab.href} label={tab.label} icon={tab.icon} active={tab.isActive(pathname)} />
          ))}
        </div>
        {action}
      </nav>
    </>
  );
}
