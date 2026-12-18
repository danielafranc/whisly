import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";

export function ProfileAvatarLink({ name }: { name: string }) {
  return (
    <Link
      href="/dashboard/profile"
      aria-label="Perfil"
      className="pressable rounded-full shadow-[0_4px_12px_rgb(52_40_80/0.1)]"
    >
      <Avatar name={name} size={44} />
    </Link>
  );
}
