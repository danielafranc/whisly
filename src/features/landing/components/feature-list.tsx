import { IconChip } from "@/components/ui/icon-chip";
import { GiftIcon, LinkIcon, StoryIcon } from "@/components/ui/icons";

const FEATURES = [
  { icon: LinkIcon, title: "Pegá el link de cualquier tienda" },
  { icon: StoryIcon, title: "Compartila en tu historia o tu bio" },
  { icon: GiftIcon, title: "Tus amigas reservan sin repetir" },
] as const;

/** Las tres ideas de la app, en tarjetas de vidrio. */
export function FeatureList() {
  return (
    <ul className="mt-12 grid gap-3 md:grid-cols-3">
      {FEATURES.map(({ icon: Icon, title }) => (
        <li key={title} className="glass flex items-center gap-3.5 rounded-[28px] p-3 pr-5">
          <IconChip>
            <Icon size={20} />
          </IconChip>
          <span className="text-[17px] leading-snug font-semibold">{title}</span>
        </li>
      ))}
    </ul>
  );
}
