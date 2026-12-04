"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type AddWishContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const AddWishContext = createContext<AddWishContextValue | null>(null);

/**
 * Estado del sheet "Nuevo deseo", compartido por la isla "+" de la tab bar,
 * el estado vacío de la lista y el propio sheet.
 */
export function AddWishProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const value = useMemo(() => ({ isOpen, open, close }), [isOpen, open, close]);

  return <AddWishContext value={value}>{children}</AddWishContext>;
}

export function useAddWish() {
  const context = useContext(AddWishContext);
  if (!context) throw new Error("useAddWish tiene que usarse dentro de <AddWishProvider>");
  return context;
}
