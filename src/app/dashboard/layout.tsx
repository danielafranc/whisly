import { Suspense } from "react";
import { TabBar } from "@/components/navigation/tab-bar";
import { AddWishButton } from "@/features/wishes/components/add-wish/add-wish-button";
import { AddWishProvider } from "@/features/wishes/components/add-wish/add-wish-context";
import { AddWishSheet } from "@/features/wishes/components/add-wish/add-wish-sheet";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <AddWishProvider>
      <main className="relative mx-auto w-full max-w-xl flex-1 overflow-x-clip px-5 pt-[max(56px,env(safe-area-inset-top))] pb-40">
        {children}
      </main>
      {/* Both read the URL, so they need Suspense */}
      <Suspense>
        <TabBar action={<AddWishButton />} />
        <AddWishSheet />
      </Suspense>
    </AddWishProvider>
  );
}
