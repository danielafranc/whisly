import Link from "next/link";
import { cn } from "@/lib/cn";

type TabBarLinkProps = {
  href: string;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  active: boolean;
};

/** Pestaña circular de la tab bar: solo ícono; la activa lleva el orbe rosa. */
export function TabBarLink({ href, label, icon: Icon, active }: TabBarLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "pressable grid size-[52px] place-items-center rounded-full",
        active ? "bg-orb text-white" : "text-white/60 hover:text-white",
      )}
    >
      <Icon size={22} strokeWidth={active ? 2 : 1.8} />
    </Link>
  );
}
