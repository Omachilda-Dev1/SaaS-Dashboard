"use client";

import React, { createContext, useContext, useState } from "react";
import { NewReservationModal, type ReservationPrefill } from "@/components/reservations/NewReservationModal";
import { ReservationDrawer } from "@/components/reservations/ReservationDrawer";
import { useHotel } from "./HotelContext";

interface UICtx {
  openReservation: (id: string) => void;
  newReservation: (prefill?: ReservationPrefill) => void;
}

const Ctx = createContext<UICtx | null>(null);

export function UIProvider({ children }: { children: React.ReactNode }) {
  const [resId, setResId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [prefill, setPrefill] = useState<ReservationPrefill | undefined>();
  const { ready } = useHotel();

  return (
    <Ctx.Provider
      value={{
        openReservation: setResId,
        newReservation: (p) => {
          setPrefill(p);
          setNewOpen(true);
        },
      }}
    >
      {children}
      {ready && (
        <>
          <ReservationDrawer id={resId} onClose={() => setResId(null)} />
          <NewReservationModal open={newOpen} prefill={prefill} onClose={() => setNewOpen(false)} onCreated={(id) => setResId(id)} />
        </>
      )}
    </Ctx.Provider>
  );
}

export function useUI() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useUI must be used within UIProvider");
  return ctx;
}
