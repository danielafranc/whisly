"use client";

import { usePathname, useRouter } from "next/navigation";
import { Sheet } from "@/components/ui/sheet/sheet";
import { useAddWish } from "./add-wish-context";
import { AddWishForm } from "./add-wish-form";

const HOME = "/dashboard";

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
