import { Avatar } from "@/components/ui/avatar";

/** Cabecera de vidrio de la lista compartida: de quién son los deseos. */
export function OwnerHero({ displayName, username }: { displayName: string; username: string }) {
  return (
    <section className="glass relative flex items-center gap-3.5 rounded-[32px] p-5">
      <Avatar name={displayName} size={56} />
      <div className="min-w-0">
        <h1 className="truncate text-[28px] leading-[34px] font-bold tracking-[-0.02em]">{displayName}</h1>
        <p className="truncate text-[15px] text-ink-2">@{username}</p>
      </div>
    </section>
  );
}
