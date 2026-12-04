import { ArrowUpRight } from "@/components/ui/icons";
import { PillContent } from "@/components/ui/pill/pill-content";
import { pillClassName } from "@/components/ui/pill/pill-styles";

/** Link externo a la tienda del producto (se abre en otra pestaña). */
export function StoreLink({ url, store }: { url: string; store: string | null }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={pillClassName({ variant: "light", size: "lg", block: true })}
    >
      <PillContent size="lg" icon={<ArrowUpRight size={18} />}>
        Ver en {store ?? "la tienda"}
      </PillContent>
    </a>
  );
}
