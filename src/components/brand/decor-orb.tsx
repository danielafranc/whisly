import { cn } from "@/lib/cn";

export function DecorOrb({ className }: { className: string }) {
  return <span aria-hidden className={cn("bg-orb-decor pointer-events-none absolute rounded-full", className)} />;
}
