"use client";

import { usePathname, useRouter } from "next/navigation";
import { Sheet } from "@/components/ui/sheet/sheet";
import { useAddWish } from "./add-wish-context";
import { AddWishForm } from "./add-wish-form";

const HOME = "/dashboard";

/**
 * Sheet "Nuevo deseo". Si se agrega desde otra pestaña, vuelve a
 * "Mis deseos" para ver el deseo nuevo. Lee la URL: va dentro de <Suspense>.
 */
export function AddWishSheet() {
  const { isOpen, close } = useAddWish();
  const pathname = usePathname();
  const router = useRouter();

  function handleAdded() {
    close();
    if (pathname !== HOME) router.push(HOME);
  }

  return (
    <Sheet open={isOpen} onClose={close} title="Nuevo deseo">
      <AddWishForm onAdded={handleAdded} />
    </Sheet>
  );
}
