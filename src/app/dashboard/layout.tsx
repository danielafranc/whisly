import { Suspense } from "react";
import { TabBar } from "@/components/tab-bar";

/** Shell de la app logueada: columna tipo iPhone + tab bar flotante. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <main className="mx-auto w-full max-w-xl flex-1 px-4 pb-36">{children}</main>
      {/* La tab bar lee la URL (pestaña activa), por eso va en su propio Suspense */}
      <Suspense>
        <TabBar />
      </Suspense>
    </>
  );
}
