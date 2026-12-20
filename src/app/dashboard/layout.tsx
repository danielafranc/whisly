import { Suspense } from "react";
import { ScrollEdge } from "@/components/layout/scroll-edge";
import { TabBar } from "@/components/navigation/tab-bar";
import { AddWishButton } from "@/features/wishes/components/add-wish/add-wish-button";
import { AddWishProvider } from "@/features/wishes/components/add-wish/add-wish-context";
import { AddWishSheet } from "@/features/wishes/components/add-wish/add-wish-sheet";

/**
 * Shell de la app logueada: columna tipo iPhone, tab bar flotante y el
 * sheet "Nuevo deseo" disponible desde cualquier pestaña.
 */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AddWishProvider>
      <ScrollEdge edge="top" />
      <main className="relative mx-auto w-full max-w-xl flex-1 overflow-x-clip px-5 pt-[max(56px,env(safe-area-inset-top))] pb-40">
        {children}
      </main>
      {/* Ambos leen la URL (pestaña activa / volver al inicio): van en Suspense */}
      <Suspense>
        <TabBar action={<AddWishButton />} />
        <AddWishSheet />
      </Suspense>
    </AddWishProvider>
  );
}
