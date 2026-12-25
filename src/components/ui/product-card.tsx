import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { ProductImage } from "./product-image";

export type ProductCardItem = {
  id: string;
  title: string;
  store: string | null;
  price: number | null;
  currency: string | null;
  image_url: string | null;
};

type ProductCardProps = {
  product: ProductCardItem;
  onSelect: () => void;
  badge?: React.ReactNode;
  dimmed?: boolean;
};

export function ProductCard({ product, onSelect, badge, dimmed = false }: ProductCardProps) {
  const price = formatPrice(product.price, product.currency);

  return (
    <button
      type="button"
      onClick={onSelect}
      className="card pressable relative block aspect-4/5 w-full overflow-hidden rounded-[26px] text-left"
    >
      <ProductImage
        src={product.image_url}
        alt=""
        seed={product.id}
        fit="cover"
        iconSize={44}
        placeholderLabel="Sin foto"
        placeholderClassName="pb-[42%]"
        className={cn("absolute inset-0 size-full", dimmed && "opacity-50")}
      />
      {badge && <span className="absolute top-2.5 left-2.5">{badge}</span>}
      <span className="absolute inset-x-1.5 bottom-1.5 flex flex-col gap-[3px] rounded-[20px] border border-white/80 bg-white/68 px-2.5 pt-[9px] pb-2.5 backdrop-blur-[18px] backdrop-saturate-160">
        {product.store && (
          <span className="truncate text-[10.5px] leading-[13px] font-semibold tracking-[0.08em] text-ink-2 uppercase">
            {product.store}
          </span>
        )}
        <span className={cn("line-clamp-2 text-[15px] leading-[19px] font-semibold", dimmed && "text-ink-2")}>
          {product.title}
        </span>
        {price && (
          <span className={cn("mt-[3px] text-base leading-5 font-bold tracking-[-0.01em] tabular-nums", dimmed && "text-ink-2")}>
            {price}
          </span>
        )}
      </span>
    </button>
  );
}
