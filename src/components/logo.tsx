import Link from "next/link";
import { APP_NAME } from "@/lib/env";

/** Marca: un moño (el ícono de la estética coquette). */
export function Bow({ className = "h-7 w-7", color = "var(--color-rose)" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path
        d="M24 21c-4-6-14-11-17-7.5S9 27 24 24.5C39 27 44 17 41 13.5S28 15 24 21z"
        fill={color}
        opacity="0.9"
      />
      <path d="M22 25l-7 15 5-1.5 2.5 3.5L25 27zM26 25l7 15-5-1.5-2.5 3.5L23 27z" fill={color} />
      <ellipse cx="24" cy="22.5" rx="4" ry="3.6" fill={color} />
      <path d="M13 15.5c3 .2 6 2 8 4.5M35 15.5c-3 .2-6 2-8 4.5" stroke="white" strokeOpacity=".55" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/", size = "md" }: { href?: string; size?: "md" | "lg" }) {
  return (
    <Link href={href} className="flex items-center gap-1.5" aria-label={APP_NAME}>
      <Bow className={size === "lg" ? "h-10 w-10" : "h-8 w-8"} />
      <span className={`serif-soft font-semibold ${size === "lg" ? "text-[32px]" : "text-[24px]"}`}>{APP_NAME}</span>
    </Link>
  );
}
