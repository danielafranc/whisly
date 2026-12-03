"use client";

import Link from "next/link";
import { useActionState, useState, useSyncExternalStore } from "react";
import { signOut, updateProfile } from "@/app/actions";
import { ChevronRight, CopyIcon, GlobeIcon, LogoutIcon, PencilIcon } from "@/components/icons";
import { Sheet } from "@/components/sheet";
import { SubmitButton } from "@/components/submit-button";
import type { ActionState, Profile } from "@/lib/types";

const noopSubscribe = () => () => {};

/** Ícono cuadrado de color, como en Ajustes de iOS */
function RowIcon({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white ${className}`}>{children}</span>;
}

export function ProfileActions({ profile, email, fallbackOrigin }: { profile: Profile; email: string; fallbackOrigin: string }) {
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => fallbackOrigin);
  const profileUrl = `${origin}/u/${profile.username}`;
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const result = await updateProfile(prev, fd);
    if (result?.ok) setEditing(false);
    return result;
  }, undefined);

  return (
    <>
      <div className="mt-8 space-y-6">
        <div className="list-group">
          <Link href={`/u/${profile.username}`} className="row-tap">
            <RowIcon className="bg-gradient-to-br from-[#ff8fb8] to-rose">
              <GlobeIcon size={17} />
            </RowIcon>
            <span className="flex-1">Ver mi perfil público</span>
            <ChevronRight size={18} className="text-ink-3" />
          </Link>
          <button
            className="row-tap"
            onClick={async () => {
              await navigator.clipboard.writeText(profileUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            <RowIcon className="bg-gradient-to-br from-[#c7b3ff] to-[#8f6be8]">
              <CopyIcon size={17} />
            </RowIcon>
            <span className="flex-1">Copiar link para la bio</span>
            <span className="text-[15px] text-ink-2">{copied ? "¡Copiado!" : ""}</span>
          </button>
          <button className="row-tap" onClick={() => setEditing(true)}>
            <RowIcon className="bg-gradient-to-br from-[#ffd36e] to-[#f2a93b]">
              <PencilIcon size={17} />
            </RowIcon>
            <span className="flex-1">Editar nombre y bio</span>
            <ChevronRight size={18} className="text-ink-3" />
          </button>
        </div>

        <div>
          <p className="section-label">Cuenta</p>
          <div className="list-group">
            <div className="row">
              <span className="flex-1">Mail</span>
              <span className="truncate text-ink-2">{email}</span>
            </div>
            <form action={signOut}>
              <button className="row-tap text-[#e8304f]">
                <RowIcon className="bg-[#ff5b74]">
                  <LogoutIcon size={17} />
                </RowIcon>
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Editar perfil">
        <form action={action} className="space-y-6">
          <div className="list-group">
            <label className="row">
              <span className="w-20 shrink-0 font-medium">Nombre</span>
              <input
                name="display_name"
                required
                maxLength={60}
                defaultValue={profile.display_name}
                className="min-w-0 flex-1 bg-transparent py-1 outline-none"
              />
            </label>
            <div className="row">
              <span className="w-20 shrink-0 font-medium">Usuario</span>
              <span className="text-ink-2">@{profile.username}</span>
            </div>
          </div>
          <div>
            <p className="section-label">Bio</p>
            <div className="list-group">
              <label className="row">
                <span className="sr-only">Bio</span>
                <textarea
                  name="bio"
                  rows={3}
                  maxLength={160}
                  defaultValue={profile.bio ?? ""}
                  className="min-w-0 flex-1 resize-none bg-transparent py-1 outline-none placeholder:text-ink-3"
                  placeholder="Amo el café, los libros y todo lo rosa."
                />
              </label>
            </div>
          </div>
          {state?.error && <p className="px-4 text-[15px] text-rose">{state.error}</p>}
          <SubmitButton className="btn-primary btn-lg w-full">Guardar</SubmitButton>
        </form>
      </Sheet>
    </>
  );
}
