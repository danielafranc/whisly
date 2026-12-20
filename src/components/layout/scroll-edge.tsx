import { cn } from "@/lib/cn";

const EDGE_CLASS = {
  top: "scroll-edge-top",
  bottom: "scroll-edge-bottom",
} as const;

export function ScrollEdge({ edge }: { edge: keyof typeof EDGE_CLASS }) {
  return (
    <div aria-hidden className={cn("scroll-edge", EDGE_CLASS[edge])}>
      {/* Five blur layers and the color fade, styled by `scroll-edge` in globals.css */}
      <span />
      <span />
      <span />
      <span />
      <span />
      <span />
    </div>
  );
}
