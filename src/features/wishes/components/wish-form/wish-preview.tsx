import { PhotoPicker } from "./photo-picker";

type WishPreviewProps = {
  imageUrl: string;
  title: string;
  onTitleChange: (value: string) => void;
  /** Mientras se lee el link o se sube la foto, la foto muestra un esqueleto. */
  busy: boolean;
  onPickPhoto: (file: File) => void;
  seed: string;
};

/** Vista previa del producto: foto (tocable para subir/cambiar) + nombre editable. */
export function WishPreview({ imageUrl, title, onTitleChange, busy, onPickPhoto, seed }: WishPreviewProps) {
  return (
    <div className="flex items-center gap-3.5 rounded-[28px] bg-pearl p-2.5">
      <PhotoPicker imageUrl={imageUrl} seed={seed} busy={busy} onPick={onPickPhoto} />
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
