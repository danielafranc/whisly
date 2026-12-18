"use client";

import { useState } from "react";
import { GiftIcon } from "@/components/ui/icons";
import { PillButton } from "@/components/ui/pill/pill-button";
import type { SharedItem } from "@/lib/types";
import { useReservation } from "../hooks/use-reservation";
import { reservationState } from "../lib/reservation-state";
import { GiverNameForm } from "./giver-name-form";
import { MyReservationCard } from "./my-reservation-card";

type ReserveFlowProps = {
  item: SharedItem;
  startReserving: boolean;
};

export function ReserveFlow({ item, startReserving }: ReserveFlowProps) {
  const { token, busy, error, reserve, undo } = useReservation(item.id);
  const [askingName, setAskingName] = useState(startReserving);
  const state = reservationState(item, Boolean(token));

  if (state === "hidden") return null;
  if (state === "mine") return <MyReservationCard onUndo={undo} busy={busy} />;
  if (state === "taken") {
    return (
      <p className="grid h-14 place-items-center rounded-full bg-fill text-[17px] font-semibold text-ink-2">
        Ya lo reservaron
      </p>
    );
  }
  if (askingName) {
    return (
      <GiverNameForm
        busy={busy}
        error={error}
        onSubmit={async (name) => {
          if (await reserve(name)) setAskingName(false);
        }}
      />
    );
  }
  return (
    <PillButton size="lg" block orb={<GiftIcon size={20} strokeWidth={2} />} onClick={() => setAskingName(true)}>
      Lo regalo yo
    </PillButton>
  );
}
