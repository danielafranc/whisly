import { LogoutIcon } from "@/components/ui/icons";
import { signOut } from "../actions";
import { SettingsRow } from "./settings-row";

/** Fila "Cerrar sesión" (Server Action, funciona sin JavaScript). */
export function SignOutRow() {
  return (
    <form action={signOut}>
      <SettingsRow type="submit" tone="danger" icon={<LogoutIcon size={18} />} label="Cerrar sesión" />
    </form>
  );
}
