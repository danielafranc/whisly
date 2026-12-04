import { Avatar } from "@/components/ui/avatar";

/** Avatar grande, nombre y @usuario de la persona logueada. */
export function ProfileHeader({ displayName, username }: { displayName: string; username: string }) {
  return (
    <header className="relative flex flex-col items-center text-center">
      <Avatar name={displayName} size={104} className="shadow-[0_14px_34px_rgb(52_40_80/0.14)]" />
      <h1 className="mt-3.5 text-[28px] leading-[34px] font-bold tracking-[-0.02em]">{displayName}</h1>
      <p className="mt-0.5 text-ink-2">@{username}</p>
    </header>
  );
}
