import Link from "next/link";
import { Bow } from "./logo";

const PASTELS = [
  "from-[#ffd6e6] to-[#ffeef4]",
  "from-[#e9e0ff] to-[#f7f2ff]",
  "from-[#fff0c2] to-[#fff8e1]",
  "from-[#ffd9cf] to-[#fff0eb]",
  "from-[#d8f3e6] to-[#effaf4]",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Portada de lista estilo "álbum": collage 2x2 con las fotos de los
 * productos, o un degradado pastel con un moño si todavía no tiene fotos.
 */
export function ListCover({
  href,
  id,
  title,
  subtitle,
  images,
}: {
  href: string;
  id: string;
  title: string;
  subtitle: string;
  images: string[];
}) {
  const pastel = PASTELS[hash(id) % PASTELS.length];
  const tiles = images.slice(0, 4);

  return (
    <Link href={href} className="block transition-transform duration-300 ease-[var(--ease-spring)] active:scale-[0.97]">
      <div className={`relative aspect-square overflow-hidden rounded-[22px] bg-gradient-to-br ${pastel} shadow-[0_12px_28px_-18px_rgb(122_40_78/0.45)]`}>
        {tiles.length >= 2 ? (
          <div className="grid h-full grid-cols-2 grid-rows-2 gap-[2px] bg-[#f6e6ed]">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-center bg-white">
                {tiles[i] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={tiles[i]} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-2" />
                ) : (
                  <Bow className="h-1/3 w-1/3 opacity-25" />
                )}
              </div>
            ))}
          </div>
        ) : tiles.length === 1 ? (
          <div className="flex h-full items-center justify-center bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tiles[0]} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-contain p-4" />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <Bow className="h-1/3 w-1/3 drop-shadow-[0_6px_10px_rgb(204_51_105/0.25)]" />
          </div>
        )}
      </div>
      <p className="mt-2 truncate px-0.5 text-[17px] leading-tight font-semibold">{title}</p>
      <p className="truncate px-0.5 text-[15px] text-ink-2">{subtitle}</p>
    </Link>
  );
}
