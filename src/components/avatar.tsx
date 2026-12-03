import { initials } from "@/lib/format";

/**
 * Avatar con iniciales y anillo degradado rosa → lila (como una historia
 * de Instagram sin ver).
 */
export function Avatar({ name, size = 64, ring = true }: { name: string; size?: number; ring?: boolean }) {
  const inner = (
    <span
      className="flex items-center justify-center rounded-full bg-gradient-to-br from-rose-soft via-[#ffe9f1] to-lilac-soft font-semibold text-rose-deep"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
  if (!ring) return inner;
  return (
    <span className="inline-flex rounded-full bg-gradient-to-tr from-[#ff8fb8] via-rose to-lilac p-[3px]">
      <span className="rounded-full bg-blush p-[3px]">{inner}</span>
    </span>
  );
}
