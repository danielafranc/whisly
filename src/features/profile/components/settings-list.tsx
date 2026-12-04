import { EditProfileRow } from "./edit-profile-row";
import { SignOutRow } from "./sign-out-row";

/** Ajustes de la cuenta, en una tarjeta con separadores. */
export function SettingsList({ displayName }: { displayName: string }) {
  return (
    <section
      aria-label="Ajustes"
      className="card relative overflow-hidden rounded-[26px] py-1 [&>*+*]:border-t [&>*+*]:border-sep"
    >
      <EditProfileRow displayName={displayName} />
      <SignOutRow />
    </section>
  );
}
