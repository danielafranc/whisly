import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { createAnonClient } from "./supabase/anon";
import { safeFetch } from "./safe-fetch";
import { APP_NAME, env } from "./env";
import type { SharedWishlist } from "./types";

/* Paleta "Pearl glass" (ver globals.css) */
const C = {
  pearl: "#f4f2f7",
  tile: "#ece8f4",
  ink: "#18161d",
  inkSoft: "#625d6c",
};
const BG = "linear-gradient(160deg, #e2daf7 0%, #f4f2f7 48%, #f8dce6 100%)";
const ORB = "radial-gradient(circle at 30% 25%, #ffc9da 0%, #ee8db0 40%, #d4618c 85%)";
const AVATAR = "linear-gradient(135deg, #e6defa 0%, #f9e2eb 100%)";

async function loadFonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [display, sans, sansBold] = await Promise.all([
    readFile(join(dir, "fraunces-latin-600-italic.woff")),
    readFile(join(dir, "inter-latin-500-normal.woff")),
    readFile(join(dir, "inter-latin-700-normal.woff")),
  ]);
  return [
    { name: "Fraunces", data: display, weight: 600 as const, style: "italic" as const },
    { name: "Inter", data: sans, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: sansBold, weight: 700 as const, style: "normal" as const },
  ];
}

/** Mercado Libre sirve .webp, que Satori no soporta; pedimos la versión .jpg */
function preferJpeg(url: string) {
  return /mlstatic\.com/.test(url) ? url.replace(/\.webp(\?.*)?$/i, ".jpg") : url;
}

/**
 * Descarga una imagen de producto y la devuelve como data URI.
 * Satori solo maneja jpeg/png de forma confiable: el resto se descarta.
 */
async function toDataUri(url: string | null): Promise<string | null> {
  if (!url) return null;
  try {
    const res = await safeFetch(preferJpeg(url), { timeoutMs: 4000, maxBytes: 2_500_000 });
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (res.status >= 400 || !["image/jpeg", "image/png"].includes(type)) return null;
    return `data:${type};base64,${Buffer.from(res.body).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function loadListForImage(shareId: string) {
  if (!/^[0-9a-f]{12}$/.test(shareId)) return null;
  const supabase = createAnonClient();
  const { data } = await supabase.rpc("get_shared_wishlist", { p_share_id: shareId });
  const list = data as SharedWishlist | null;
  if (!list) return null;

  // Hasta 4 fotos, priorizando lo que más quiere
  const candidates = list.items.filter((i) => i.image_url).slice(0, 6);
  const images = (await Promise.all(candidates.map((i) => toDataUri(i.image_url))))
    .filter((x): x is string => Boolean(x))
    .slice(0, 4);

  return { list, images };
}

/** Moño de trazo fino (misma marca que la app). */
function Bow({ size, color = C.ink }: { size: number; color?: string }) {
  return (
    <svg
      width={size}
      height={(size * 28) / 40}
      viewBox="0 0 40 28"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 11C16 5 6 1 4 5s2 11 16 6z" />
      <path d="M20 11c4-6 14-10 16-6s-2 11-16 6z" />
      <circle cx="20" cy="11" r="2.4" />
      <path d="M18.5 13 13 25M21.5 13 27 25" />
    </svg>
  );
}

function Tile({ src, size }: { src: string | null; size: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.16,
        background: src ? "white" : C.tile,
        boxShadow: "0 18px 40px -22px rgba(52,40,80,0.35)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
        <img src={src} width={size * 0.86} height={size * 0.86} style={{ objectFit: "contain" }} />
      ) : (
        <Bow size={size * 0.42} color="#c9bfd6" />
      )}
    </div>
  );
}

function host() {
  return env.siteUrl.replace(/^https?:\/\//, "");
}

const titleStyle = {
  display: "flex",
  fontFamily: "Fraunces",
  fontStyle: "italic" as const,
  fontWeight: 600,
  color: C.ink,
};

/** Imagen 1200x630 para la vista previa del link (WhatsApp, iMessage, X…) */
export async function renderOgImage(shareId: string) {
  const [data, fonts] = await Promise.all([loadListForImage(shareId), loadFonts()]);
  const title = data?.list.wishlist.title ?? APP_NAME;
  const owner = data ? data.list.owner.display_name : "Wishlist compartida";
  const count = data?.list.items.length ?? 0;
  const tiles = data?.images.length ? data.images.slice(0, 3) : [null, null, null];

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: BG, padding: 64, fontFamily: "Inter", color: C.ink }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, paddingRight: 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 34 }}>
            <Bow size={52} />
            <span style={{ ...titleStyle }}>{APP_NAME}</span>
          </div>
          <div style={{ display: "flex", marginTop: 60, fontSize: 30, color: C.inkSoft, fontWeight: 700 }}>
            La wishlist de {owner}
          </div>
          <div style={{ ...titleStyle, marginTop: 10, fontSize: title.length > 26 ? 66 : 84, lineHeight: 1.02, letterSpacing: -2 }}>
            {title}
          </div>
          <div style={{ display: "flex", marginTop: "auto", alignItems: "center", gap: 12, fontSize: 26, color: C.inkSoft }}>
            <span style={{ display: "flex", background: C.ink, borderRadius: 999, padding: "8px 20px", color: "white", fontWeight: 700 }}>
              {count === 1 ? "1 deseo" : `${count} deseos`}
            </span>
            {host()}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, justifyContent: "center" }}>
          {tiles.map((src, i) => (
            <div key={i} style={{ display: "flex", marginLeft: i === 1 ? -64 : 0, transform: `rotate(${i === 1 ? -4 : 3}deg)` }}>
              <Tile src={src} size={152} />
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts },
  );
}

/** Imagen 1080x1920 para historias de Instagram */
export async function renderStoryImage(shareId: string) {
  const [data, fonts] = await Promise.all([loadListForImage(shareId), loadFonts()]);
  if (!data) return null;
  const { list, images } = data;
  const grid = [...images, null, null, null, null].slice(0, 4);
  const initials = list.owner.display_name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: BG,
          padding: "150px 80px 230px",
          fontFamily: "Inter",
          color: C.ink,
        }}
      >
        <div style={{ display: "flex", padding: 6, borderRadius: 999, backgroundImage: ORB }}>
          <div style={{ display: "flex", padding: 6, borderRadius: 999, background: C.pearl }}>
            <div
              style={{
                width: 150,
                height: 150,
                borderRadius: 999,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundImage: AVATAR,
                color: C.ink,
                fontSize: 56,
                fontWeight: 700,
              }}
            >
              {initials}
            </div>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 22, fontSize: 38, fontWeight: 700, color: C.inkSoft }}>@{list.owner.username}</div>
        <div
          style={{
            ...titleStyle,
            textAlign: "center",
            justifyContent: "center",
            marginTop: 14,
            fontSize: list.wishlist.title.length > 22 ? 96 : 120,
            lineHeight: 1,
            letterSpacing: -3,
          }}
        >
          {list.wishlist.title}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 34, width: 900, justifyContent: "center", marginTop: 56 }}>
          {grid.map((src, i) => (
            <div key={i} style={{ display: "flex", transform: `rotate(${[-3, 2, 2, -2][i]}deg)` }}>
              <Tile src={src} size={350} />
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: "auto", fontSize: 40, fontWeight: 700 }}>
          <Bow size={50} />
          Mirá mi wishlist
        </div>
        {/* Zona libre para el sticker de "Enlace" */}
        <div
          style={{
            display: "flex",
            width: 880,
            height: 200,
            marginTop: 24,
            borderRadius: 999,
            background: "rgba(255,255,255,0.72)",
            border: "4px dashed #d8cde6",
            boxShadow: "0 20px 40px -24px rgba(52,40,80,0.35)",
          }}
        />
      </div>
    ),
    { width: 1080, height: 1920, fonts },
  );
}
