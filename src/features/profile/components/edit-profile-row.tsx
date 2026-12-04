"use client";

import { useState } from "react";
import { PersonIcon } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/sheet/sheet";
import { EditProfileForm } from "./edit-profile-form";
import { SettingsRow } from "./settings-row";

/** Fila "Editar perfil" que abre su sheet. */
export function EditProfileRow({ displayName }: { displayName: string }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <SettingsRow icon={<PersonIcon size={18} />} label="Editar perfil" onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={close} title="Editar perfil">
        <EditProfileForm displayName={displayName} onSaved={close} />
      </Sheet>
    </>
  );
}
