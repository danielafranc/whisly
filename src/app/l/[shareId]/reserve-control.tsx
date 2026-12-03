"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Check, GiftIcon } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";

/*
 * Reservas sin cuenta: el token para deshacer se guarda en localStorage.
 * Formato: { [itemId]: cancelToken }
 */
const TOKENS_KEY = "wishly:reservations";
const NAME_KEY = "wishly:giver-name";

function readTokens(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(TOKENS_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function writeTokens(tokens: Record<string, string>) {
  try {
    localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
    window.dispatchEvent(new Event("wishly-storage"));
  } catch {}
}
function subscribe(cb: () => void) {
  window.addEventListener("wishly-storage", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("wishly-storage", cb);
    window.removeEventListener("storage", cb);
  };
}

/** Si este navegador reservó el item (sin cuenta). Para las tarjetas del grid. */
export function useLocalReservation(itemId: string) {
  return useSyncExternalStore(subscribe, () => Boolean(readTokens()[itemId]), () => false);
}

const ERRORS: Record<string, string> = {
  already_reserved: "Alguien lo reservó recién. Elegí otro.",
  cannot_reserve_own_item: "No podés reservar algo de tu propia lista.",
  invalid_name: "Poné tu nombre (máximo 60 caracteres).",
  item_not_found: "Este producto ya no está en la lista.",
};

export function ReserveControl({
  itemId,
  quantity,
  reservedQuantity,
  reservedByMe,
  ownerName,
}: {
  itemId: string;
  quantity: number;
  reservedQuantity: number;
  reservedByMe: boolean;
  ownerName: string;
}) {
  const router = useRouter();
  const localToken = useSyncExternalStore(subscribe, () => readTokens()[itemId] ?? null, () => null);
  const [asking, setAsking] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mine = reservedByMe || Boolean(localToken);
  const remaining = Math.max(quantity - reservedQuantity, 0);

  async function reserve(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const supabase = createClient();
    const { data, error } = await supabase.rpc("reserve_item", {
      p_item_id: itemId,
      p_giver_name: name.trim(),
      p_quantity: 1,
    });
    setBusy(false);
    if (error) {
      const key = Object.keys(ERRORS).find((k) => error.message.includes(k));
      setError(key ? ERRORS[key] : "No pudimos reservarlo. Probá de nuevo.");
      if (key === "already_reserved") router.refresh();
      return;
    }
    try {
      localStorage.setItem(NAME_KEY, name.trim());
    } catch {}
    writeTokens({ ...readTokens(), [itemId]: data as string });
    setAsking(false);
    router.refresh();
  }

  async function undo() {
    setBusy(true);
    const supabase = createClient();
    await supabase.rpc("cancel_reservation", { p_item_id: itemId, p_token: localToken });
    const tokens = readTokens();
    delete tokens[itemId];
    writeTokens(tokens);
    setBusy(false);
    router.refresh();
  }

  if (mine) {
    return (
      <div className="card flex animate-pop items-center gap-3 p-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mint-soft text-mint">
          <Check size={22} strokeWidth={2.6} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Lo regalás vos</span>
          <span className="block text-[15px] text-ink-2">{ownerName} no se entera.</span>
        </span>
        <button className="btn-plain text-[15px]" onClick={undo} disabled={busy}>
          {busy ? "…" : "Deshacer"}
        </button>
      </div>
    );
  }

  if (remaining === 0) {
    return (
      <div className="flex min-h-[52px] items-center justify-center rounded-full bg-fill font-medium text-ink-2">
        Ya lo reservaron
      </div>
    );
  }

  if (asking) {
    return (
      <form onSubmit={reserve} className="space-y-3">
        <label htmlFor={`giver-${itemId}`} className="field-label">
          ¿Quién lo regala?
        </label>
        <input
          id={`giver-${itemId}`}
          className="field"
          placeholder="Tu nombre"
          maxLength={60}
          required
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <p className="px-1 text-[13px] text-ink-2">
          Solo lo ven otros invitados, para no repetir. {ownerName} no se entera.
        </p>
        {error && <p className="px-1 text-[15px] text-rose">{error}</p>}
        <button className="btn-primary btn-lg w-full" disabled={busy || !name.trim()}>
          {busy ? "Reservando…" : "Confirmar reserva"}
        </button>
      </form>
    );
  }

  return (
    <div>
      <button
        className="btn-primary btn-lg w-full"
        onClick={() => {
          try {
            setName(localStorage.getItem(NAME_KEY) ?? "");
          } catch {}
          setAsking(true);
        }}
      >
        <GiftIcon size={20} /> Lo regalo yo
      </button>
      {quantity > 1 && (
        <p className="mt-2 text-center text-[13px] text-ink-2">
          Quedan {remaining} de {quantity}
        </p>
      )}
    </div>
  );
}
