"use client";

import { CameraIcon } from "@/components/ui/icons";
import { ProductImage } from "@/components/ui/product-image";
import { toneFor } from "@/components/ui/tone";
import { cn } from "@/lib/cn";

type PhotoPickerProps = {
  imageUrl: string;
  seed: string;
  /** Leyendo el link o subiendo la foto: muestra un esqueleto. */
  busy: boolean;
  onPick: (file: File) => void;
};

/**
 * Foto del deseo, tocable: sin foto invita a subir una; con foto, un botón
 * de cámara permite cambiarla (sirve también si la tienda trajo una foto
 * equivocada).
 */
export function PhotoPicker({ imageUrl, seed, busy, onPick }: PhotoPickerProps) {
  const label = imageUrl ? "Cambiar foto" : "Subir foto";

  return (
    <label
      className={cn(
        "pressable relative size-[120px] shrink-0 cursor-pointer rounded-[20px]",
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink",
        busy && "pointer-events-none",
      )}
    >
      {busy ? (
        <div aria-hidden className="size-full animate-pulse rounded-[20px] bg-white/70" />
      ) : imageUrl ? (
        <>
          <ProductImage
            src={imageUrl}
            alt=""
            seed={seed}
            iconSize={56}
            className="size-full rounded-[20px] p-1.5 shadow-[inset_0_0_0_1px_white]"
          />
          <span
            aria-hidden
            className="absolute right-1.5 bottom-1.5 grid size-8 place-items-center rounded-full bg-night text-white shadow-md"
          >
            <CameraIcon size={17} strokeWidth={1.8} />
          </span>
        </>
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex size-full flex-col items-center justify-center gap-1.5 rounded-[20px] text-ink/75",
            toneFor(seed),
          )}
        >
          <CameraIcon size={34} strokeWidth={1.3} />
          <span className="text-[13px] font-semibold">Subir foto</span>
        </span>
      )}
      <input
        type="file"
        accept="image/*"
        aria-label={label}
        disabled={busy}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Se limpia para poder elegir el mismo archivo otra vez
          event.target.value = "";
          if (file) onPick(file);
        }}
      />
    </label>
  );
}
