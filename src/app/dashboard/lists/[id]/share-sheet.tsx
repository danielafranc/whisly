"use client";

import { useState, useSyncExternalStore, useTransition } from "react";
import { setListVisibility } from "@/app/actions";
import { CameraIcon, ChatIcon, Check, CopyIcon, GlobeIcon, LinkIcon, LockIcon, ShareIcon } from "@/components/icons";
import { Sheet } from "@/components/sheet";
import { VISIBILITY_LABEL } from "@/lib/format";
import type { Visibility } from "@/lib/types";

const noopSubscribe = () => () => {};

const VIS_ICON = { private: LockIcon, unlisted: LinkIcon, public: GlobeIcon } as const;

export function ShareSheet({
  open,
  onClose,
  listId,
  shareId,
  title,
  visibility,
  username,
  fallbackOrigin,
}: {
  open: boolean;
  onClose: () => void;
  listId: string;
  shareId: string;
  title: string;
  visibility: Visibility;
  username: string;
  fallbackOrigin: string;
}) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => fallbackOrigin);
  const canNativeShare = useSyncExternalStore(noopSubscribe, () => typeof navigator.share === "function", () => false);
  const listUrl = `${origin}/l/${shareId}`;
  const profileUrl = `${origin}/u/${username}`;
  const shareText = `Mi wishlist “${title}”`;

  const [copied, setCopied] = useState<string | null>(null);
  const [storyState, setStoryState] = useState<"idle" | "loading" | "error">("idle");
  const [pending, startTransition] = useTransition();

  async function copy(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  }

  async function shareNative() {
    try {
      await navigator.share({ title: shareText, text: shareText, url: listUrl });
    } catch {
      // La persona canceló
    }
  }

  async function shareStory() {
    setStoryState("loading");
    try {
      const res = await fetch(`/l/${shareId}/story`);
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const file = new File([blob], `wishlist-${shareId}.png`, { type: "image/png" });
      // Copiamos el link para pegarlo en el sticker de "Enlace"
      await navigator.clipboard.writeText(listUrl).catch(() => {});
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: shareText }).catch(() => {});
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(a.href);
      }
      setStoryState("idle");
    } catch {
      setStoryState("error");
    }
  }

  const isPrivate = visibility === "private";

  const actions = [
    { key: "copy", label: copied === "list" ? "¡Copiado!" : "Copiar", icon: copied === "list" ? Check : CopyIcon, onClick: () => copy(listUrl, "list"), tone: "bg-white text-ink" },
    {
      key: "wa",
      label: "WhatsApp",
      icon: ChatIcon,
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText}: ${listUrl}`)}`,
      tone: "bg-[#25d366] text-white",
    },
    {
      key: "ig",
      label: storyState === "loading" ? "Creando…" : "Historia",
      icon: CameraIcon,
      onClick: shareStory,
      tone: "bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] text-white",
    },
    ...(canNativeShare ? [{ key: "more", label: "Más", icon: ShareIcon, onClick: shareNative, tone: "bg-white text-ink" }] : []),
  ];

  return (
    <Sheet open={open} onClose={onClose} title="Compartir">
      {/* Visibilidad: control segmentado */}
      <div className="grid grid-cols-3 gap-1 rounded-[14px] bg-fill p-1" role="radiogroup" aria-label="Quién puede verla">
        {(["private", "unlisted", "public"] as const).map((v) => {
          const Icon = VIS_ICON[v];
          const active = visibility === v;
          return (
            <button
              key={v}
              role="radio"
              aria-checked={active}
              disabled={pending}
              onClick={() => startTransition(() => setListVisibility(listId, v))}
              className={`flex min-h-11 items-center justify-center gap-1.5 rounded-[11px] text-[15px] font-medium transition-all duration-200 ${
                active ? "bg-white text-ink shadow-[0_2px_8px_-2px_rgb(122_40_78/0.2)]" : "text-ink-2"
              }`}
            >
              <Icon size={16} />
              {VISIBILITY_LABEL[v].label}
            </button>
          );
        })}
      </div>
      <p className="mt-2 px-1 text-center text-[13px] text-ink-2">{VISIBILITY_LABEL[visibility].help}</p>

      {isPrivate ? (
        <div className="card mt-5 p-5 text-center">
          <LockIcon size={28} className="mx-auto text-ink-3" />
          <p className="mt-2 font-semibold">Solo vos la ves</p>
          <p className="mt-1 text-[15px] text-ink-2">Pasala a “Con link” o “Pública” para compartirla.</p>
        </div>
      ) : (
        <>
          <button
            onClick={() => copy(listUrl, "list")}
            className="card mt-5 flex w-full items-center gap-3 p-4 text-left transition-transform active:scale-[0.98]"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-soft text-rose">
              <LinkIcon size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">{title}</span>
              <span className="block truncate text-[15px] text-ink-2">{listUrl.replace(/^https?:\/\//, "")}</span>
            </span>
          </button>

          {/* Fila de acciones tipo hoja de compartir de iOS */}
          <div className="mt-5 flex justify-around">
            {actions.map(({ key, label, icon: Icon, onClick, href, tone }) => {
              const circle = (
                <>
                  <span className={`flex h-[60px] w-[60px] items-center justify-center rounded-full shadow-[0_8px_20px_-12px_rgb(122_40_78/0.5)] ${tone}`}>
                    <Icon size={26} />
                  </span>
                  <span className="text-[13px] text-ink-2">{label}</span>
                </>
              );
              return href ? (
                <a key={key} href={href} target="_blank" rel="noopener noreferrer" className="flex w-[72px] flex-col items-center gap-1.5 active:scale-95">
                  {circle}
                </a>
              ) : (
                <button key={key} onClick={onClick} className="flex w-[72px] flex-col items-center gap-1.5 active:scale-95" disabled={key === "ig" && storyState === "loading"}>
                  {circle}
                </button>
              );
            })}
          </div>
          {storyState === "error" && <p className="mt-3 text-center text-[15px] text-rose">No pudimos generar la imagen.</p>}

          <p className="section-label mt-7">Para Instagram</p>
          <div className="list-group">
            <div className="row items-start">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] text-[13px] font-bold text-white">
                1
              </span>
              <p className="text-[15px]">
                Tocá <strong>Historia</strong>: se crea la imagen y el link queda copiado.
              </p>
            </div>
            <div className="row items-start">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#962fbf] text-[13px] font-bold text-white">
                2
              </span>
              <p className="text-[15px]">
                En Instagram, sumá el sticker <strong>Enlace</strong> y pegá.
              </p>
            </div>
            <button onClick={() => copy(profileUrl, "profile")} className="row-tap">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-soft text-rose">
                <LinkIcon size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">Link para tu bio</span>
                <span className="block truncate text-[13px] text-ink-2">{profileUrl.replace(/^https?:\/\//, "")}</span>
              </span>
              <span className="text-[15px] font-medium text-rose">{copied === "profile" ? "¡Copiado!" : "Copiar"}</span>
            </button>
          </div>
          {visibility !== "public" && (
            <p className="mt-2 px-4 text-[13px] text-ink-2">Tu perfil muestra solo las listas públicas.</p>
          )}
        </>
      )}
    </Sheet>
  );
}
