import { APP_NAME } from "@/lib/env";
import { cn } from "@/lib/cn";
import { BowMark } from "./bow-mark";

const SIZE = {
  sm: { layout: "flex-row gap-1.5", bow: 28, stroke: 2, text: "text-[26px]" },
  lg: { layout: "flex-col gap-2", bow: 44, stroke: 1.8, text: "text-[48px]" },
} as const;

export function Wordmark({ size = "sm", className }: { size?: keyof typeof SIZE; className?: string }) {
  const s = SIZE[size];
  return (
    <span className={cn("flex items-center", s.layout, className)}>
      <BowMark width={s.bow} strokeWidth={s.stroke} />
      <span className={cn("serif-soft leading-none", s.text)}>{APP_NAME.toLowerCase()}</span>
    </span>
  );
}
