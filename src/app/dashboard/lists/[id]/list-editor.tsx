"use client";

import { useEffect, useState } from "react";
import { CalendarIcon, ChevronRight, Ellipsis, GlobeIcon, Heart, LinkIcon, LockIcon, Plus, ShareIcon } from "@/components/icons";
import { Bow } from "@/components/logo";
import { GlassIconButton, NavBar } from "@/components/nav-bar";
import { ProductImage } from "@/components/product-image";
import { ADD_ITEM_EVENT } from "@/components/tab-bar";
import { formatDate, formatPrice, VISIBILITY_LABEL } from "@/lib/format";
import type { Item, Wishlist } from "@/lib/types";
import { AddItemSheet } from "./add-item-sheet";
import { EditItemSheet } from "./edit-item-sheet";
import { SettingsSheet } from "./settings-sheet";
import { ShareSheet } from "./share-sheet";

type Open = "add" | "share" | "settings" | null;
const VIS_ICON = { private: LockIcon, unlisted: LinkIcon, public: GlobeIcon } as const;

export function ListEditor({
  list,
  items,
  username,
  fallbackOrigin,
}: {
  list: Wishlist;
  items: Item[];
  username: string;
  fallbackOrigin: string;
}) {
  const [open, setOpen] = useState<Open>(null);
  const [editing, setEditing] = useState<Item | null>(null);

  useEffect(() => {
    const onAdd = () => setOpen("add");
    window.addEventListener(ADD_ITEM_EVENT, onAdd);
    return () => window.removeEventListener(ADD_ITEM_EVENT, onAdd);
  }, []);

  const VisIcon = VIS_ICON[list.visibility];
  const date = formatDate(list.event_date);
  const total = items.reduce((sum, i) => sum + (i.currency === "ARS" && i.price ? i.price * i.quantity : 0), 0);

  return (
    <>
      <NavBar
        back={{ href: "/dashboard", label: "Listas" }}
        title={list.title}
        trailing={
          <>
            <GlassIconButton label="Compartir" onClick={() => setOpen("share")}>
              <ShareIcon size={20} />
            </GlassIconButton>
            <GlassIconButton label="Editar lista" onClick={() => setOpen("settings")}>
              <Ellipsis size={22} />
            </GlassIconButton>
          </>
        }
      />

      <header className="mt-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {list.occasion && <span className="chip bg-rose-soft text-rose-deep">{list.occasion}</span>}
          {date && (
            <span className="chip bg-white text-ink-2">
              <CalendarIcon size={13} /> {date}
            </span>
          )}
          <button onClick={() => setOpen("share")} className="chip bg-white text-ink-2 active:scale-95">
            <VisIcon size={13} /> {VISIBILITY_LABEL[list.visibility].label}
          </button>
        </div>
        <h1 className="large-title mt-2">{list.title}</h1>
        {list.description && <p className="mt-1 text-ink-2">{list.description}</p>}
      </header>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button className="btn-primary btn-lg" onClick={() => setOpen("share")}>
          <ShareIcon size={20} /> Compartir
        </button>
        <button className="btn-tinted btn-lg" onClick={() => setOpen("add")}>
          <Plus size={20} strokeWidth={2.6} /> Agregar
        </button>
      </div>

      {items.length === 0 ? (
        <div className="card mt-8 flex flex-col items-center px-6 py-10 text-center">
          <Bow className="h-14 w-14" />
          <p className="title-2 mt-4">Tu lista está vacía</p>
          <p className="mt-1 text-ink-2">Copiá el link de algo que te guste en Amazon, Mercado Libre o cualquier tienda.</p>
          <button className="btn-primary btn-lg mt-6" onClick={() => setOpen("add")}>
            Pegar mi primer link
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 flex items-baseline justify-between px-4">
            <p className="section-label px-0">{items.length === 1 ? "1 deseo" : `${items.length} deseos`}</p>
            {total > 0 && <p className="text-[13px] text-ink-2">Total en pesos: {formatPrice(total, "ARS")}</p>}
          </div>
          <ul className="list-group">
            {items.map((item) => {
              const price = formatPrice(item.price, item.currency);
              return (
                <li key={`${item.id}-${item.updated_at}`}>
                  <button className="row-tap" onClick={() => setEditing(item)}>
                    <ProductImage src={item.image_url} alt="" className="h-16 w-16 shrink-0 rounded-[14px] border border-sep" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 leading-snug font-medium">{item.title}</span>
                      <span className="mt-0.5 block truncate text-[15px] text-ink-2">
                        {[item.store, price, item.quantity > 1 ? `x${item.quantity}` : null].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    {item.priority === 1 && <Heart size={18} filled className="shrink-0 text-rose" aria-label="Lo que más quiero" />}
                    <ChevronRight size={18} className="shrink-0 text-ink-3" />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 px-4 text-[13px] text-ink-2">
            Tocá un deseo para editarlo. El corazón marca lo que más querés.
          </p>
        </>
      )}

      <AddItemSheet listId={list.id} open={open === "add"} onClose={() => setOpen(null)} />
      <ShareSheet
        open={open === "share"}
        onClose={() => setOpen(null)}
        listId={list.id}
        shareId={list.share_id}
        title={list.title}
        visibility={list.visibility}
        username={username}
        fallbackOrigin={fallbackOrigin}
      />
      <SettingsSheet key={list.updated_at} list={list} open={open === "settings"} onClose={() => setOpen(null)} />
      {editing && <EditItemSheet key={editing.id} item={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
