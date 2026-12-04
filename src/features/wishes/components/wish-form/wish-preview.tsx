import { ProductImage } from "@/components/ui/product-image";

type WishPreviewProps = {
  imageUrl: string;
  title: string;
  onTitleChange: (value: string) => void;
  /** Mientras se lee el link, la foto muestra un esqueleto. */
  loading: boolean;
  seed: string;
};

/** Vista previa del producto: foto + nombre editable. */
export function WishPreview({ imageUrl, title, onTitleChange, loading, seed }: WishPreviewProps) {
  return (
    <div className="flex items-center gap-3.5 rounded-[28px] bg-pearl p-2.5">
      {loading ? (
        <div aria-hidden className="size-[120px] shrink-0 animate-pulse rounded-[20px] bg-white/70" />
      ) : (
        <ProductImage
          src={imageUrl || null}
          alt=""
          seed={seed}
          iconSize={56}
          className="size-[120px] shrink-0 rounded-[20px] p-1.5 shadow-[inset_0_0_0_1px_white]"
        />
      )}
      <textarea
        name="title"
        aria-label="Nombre del deseo"
        placeholder="¿Qué deseás?"
        required
        maxLength={200}
        rows={2}
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        className="bare-input resize-none text-[20px] leading-[25px] font-semibold tracking-[-0.01em]"
      />
    </div>
  );
}
