"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type {
  ActivityEntry,
  Charge,
  Guest,
  HKStatus,
  HotelState,
  MaintenanceTicket,
  Payment,
  Reservation,
  Settings,
  Source,
  StaffMember,
} from "@/types/hotel";
import { buildSeed, rebaseState, STATE_VERSION } from "@/lib/seed";
import { todayISO } from "@/lib/dates";
import { useAuth } from "./AuthContext";

const STORAGE_KEY = "innflow-state";

type Action =
  | { type: "hydrate"; state: HotelState }
  | { type: "reservation/create"; reservation: Reservation; guest?: Guest }
  | { type: "reservation/update"; id: string; patch: Partial<Reservation> }
  | { type: "reservation/charge"; id: string; charge: Charge }
  | { type: "reservation/payment"; id: string; payment: Payment }
  | { type: "room/update"; id: string; patch: { hkStatus?: HKStatus; assignedTo?: string | null; note?: string } }
  | { type: "guest/update"; id: string; patch: Partial<Guest> }
  | { type: "ticket/create"; ticket: MaintenanceTicket }
  | { type: "ticket/update"; id: string; patch: Partial<MaintenanceTicket> }
  | { type: "rate/set"; key: string; rate: number | null }
  | { type: "stopsell/toggle"; key: string }
  | { type: "channel/update"; id: Source; patch: { connected?: boolean; commission?: number; lastSync?: string } }
  | { type: "staff/upsert"; member: StaffMember }
  | { type: "settings/update"; patch: Partial<Settings> }
  | { type: "log"; entry: ActivityEntry };

function reducer(state: HotelState, action: Action): HotelState {
  switch (action.type) {
    case "hydrate":
      return action.state;
    case "reservation/create":
      return {
        ...state,
        guests: action.guest ? [action.guest, ...state.guests] : state.guests,
        reservations: [action.reservation, ...state.reservations],
      };
    case "reservation/update":
      return { ...state, reservations: state.reservations.map((r) => (r.id === action.id ? { ...r, ...action.patch } : r)) };
    case "reservation/charge":
      return { ...state, reservations: state.reservations.map((r) => (r.id === action.id ? { ...r, charges: [...r.charges, action.charge] } : r)) };
    case "reservation/payment":
      return { ...state, reservations: state.reservations.map((r) => (r.id === action.id ? { ...r, payments: [...r.payments, action.payment] } : r)) };
    case "room/update":
      return { ...state, rooms: state.rooms.map((r) => (r.id === action.id ? { ...r, ...action.patch } : r)) };
    case "guest/update":
      return { ...state, guests: state.guests.map((g) => (g.id === action.id ? { ...g, ...action.patch } : g)) };
    case "ticket/create":
      return { ...state, tickets: [action.ticket, ...state.tickets] };
    case "ticket/update":
      return { ...state, tickets: state.tickets.map((t) => (t.id === action.id ? { ...t, ...action.patch } : t)) };
    case "rate/set": {
      const rateOverrides = { ...state.rateOverrides };
      if (action.rate == null) delete rateOverrides[action.key];
      else rateOverrides[action.key] = action.rate;
      return { ...state, rateOverrides };
    }
    case "stopsell/toggle": {
      const stopSell = { ...state.stopSell };
      if (stopSell[action.key]) delete stopSell[action.key];
      else stopSell[action.key] = true;
      return { ...state, stopSell };
    }
    case "channel/update":
      return { ...state, channels: state.channels.map((c) => (c.id === action.id ? { ...c, ...action.patch } : c)) };
    case "staff/upsert": {
      const exists = state.staff.some((s) => s.id === action.member.id);
      return { ...state, staff: exists ? state.staff.map((s) => (s.id === action.member.id ? action.member : s)) : [...state.staff, action.member] };
    }
    case "settings/update":
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case "log":
      return { ...state, activity: [action.entry, ...state.activity].slice(0, 200) };
  }
}

const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

function useHotelStore() {
  const [state, dispatch] = useReducer(reducer, null as unknown as HotelState);
  const [ready, setReady] = useState(false);
  const { user } = useAuth();
  const actor = user?.name ?? "System";

  useEffect(() => {
    const today = todayISO();
    let initial: HotelState | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as HotelState;
        if (parsed.version === STATE_VERSION) initial = rebaseState(parsed, today);
      }
    } catch {
      initial = null;
    }
    dispatch({ type: "hydrate", state: initial ?? buildSeed() });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || !state) return;
    const t = setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), 250);
    return () => clearTimeout(t);
  }, [state, ready]);

  const log = useCallback(
    (text: string, kind: ActivityEntry["kind"]) =>
      dispatch({ type: "log", entry: { id: uid("a"), at: new Date().toISOString(), actor, text, kind } }),
    [actor],
  );

  const actions = useMemo(
    () => ({
      createReservation(input: Omit<Reservation, "id" | "code" | "createdAt" | "charges" | "payments">, newGuest?: Omit<Guest, "id" | "createdAt">) {
        const guest = newGuest ? { ...newGuest, id: uid("g"), createdAt: todayISO() } : undefined;
        const codeNum = Math.max(1000, ...state.reservations.map((r) => Number(r.code.split("-")[1]) || 0)) + 1;
        const reservation: Reservation = {
          ...input,
          guestId: guest?.id ?? input.guestId,
          id: uid("res"),
          code: `MRL-${codeNum}`,
          createdAt: todayISO(),
          charges: [],
          payments: [],
        };
        dispatch({ type: "reservation/create", reservation, guest });
        log(`Created reservation ${reservation.code}`, "reservation");
        return reservation;
      },
      updateReservation(id: string, patch: Partial<Reservation>, note?: string) {
        dispatch({ type: "reservation/update", id, patch });
        if (note) log(note, "reservation");
      },
      checkIn(res: Reservation, roomId?: string) {
        dispatch({ type: "reservation/update", id: res.id, patch: { status: "checked_in", roomId: roomId ?? res.roomId } });
        log(`Checked in ${res.code}`, "reservation");
      },
      checkOut(res: Reservation) {
        dispatch({ type: "reservation/update", id: res.id, patch: { status: "checked_out" } });
        if (res.roomId) dispatch({ type: "room/update", id: res.roomId, patch: { hkStatus: "dirty" } });
        log(`Checked out ${res.code}; room set to dirty`, "reservation");
      },
      cancel(res: Reservation) {
        dispatch({ type: "reservation/update", id: res.id, patch: { status: "cancelled", roomId: null } });
        log(`Cancelled ${res.code}`, "reservation");
      },
      noShow(res: Reservation) {
        dispatch({ type: "reservation/update", id: res.id, patch: { status: "no_show", roomId: null } });
        log(`Marked ${res.code} as no-show`, "reservation");
      },
      addCharge(res: Reservation, charge: Omit<Charge, "id">) {
        dispatch({ type: "reservation/charge", id: res.id, charge: { ...charge, id: uid("ch") } });
        log(`Posted ${charge.description} to ${res.code}`, "payment");
      },
      addPayment(res: Reservation, payment: Omit<Payment, "id">) {
        dispatch({ type: "reservation/payment", id: res.id, payment: { ...payment, id: uid("p") } });
        log(`Payment of ${payment.amount.toFixed(2)} recorded on ${res.code}`, "payment");
      },
      setRoom(id: string, patch: { hkStatus?: HKStatus; assignedTo?: string | null; note?: string }, note?: string) {
        dispatch({ type: "room/update", id, patch });
        if (note) log(note, "housekeeping");
      },
      updateGuest(id: string, patch: Partial<Guest>) {
        dispatch({ type: "guest/update", id, patch });
      },
      createTicket(t: Omit<MaintenanceTicket, "id" | "createdAt" | "status">) {
        const ticket: MaintenanceTicket = { ...t, id: uid("t"), createdAt: todayISO(), status: "open" };
        dispatch({ type: "ticket/create", ticket });
        if (t.blocksRoom && t.roomId) dispatch({ type: "room/update", id: t.roomId, patch: { hkStatus: "out_of_order" } });
        log(`Reported: ${t.title}`, "maintenance");
      },
      updateTicket(t: MaintenanceTicket, patch: Partial<MaintenanceTicket>) {
        dispatch({ type: "ticket/update", id: t.id, patch });
        if (patch.status === "resolved") {
          if (t.blocksRoom && t.roomId) dispatch({ type: "room/update", id: t.roomId, patch: { hkStatus: "dirty" } });
          log(`Resolved: ${t.title}`, "maintenance");
        }
      },
      setRate(key: string, rate: number | null) {
        dispatch({ type: "rate/set", key, rate });
      },
      toggleStopSell(key: string) {
        dispatch({ type: "stopsell/toggle", key });
      },
      logRates(text: string) {
        log(text, "rates");
      },
      updateChannel(id: Source, patch: { connected?: boolean; commission?: number; lastSync?: string }) {
        dispatch({ type: "channel/update", id, patch });
      },
      upsertStaff(member: StaffMember) {
        dispatch({ type: "staff/upsert", member });
      },
      updateSettings(patch: Partial<Settings>) {
        dispatch({ type: "settings/update", patch });
        log("Updated property settings", "system");
      },
      resetDemo() {
        localStorage.removeItem(STORAGE_KEY);
        dispatch({ type: "hydrate", state: buildSeed() });
      },
      newId: uid,
    }),
    [state, log],
  );

  return { state, ready, actions };
}

type HotelCtx = ReturnType<typeof useHotelStore>;
const HotelContext = createContext<HotelCtx | null>(null);

export function HotelProvider({ children }: { children: React.ReactNode }) {
  const store = useHotelStore();
  return <HotelContext.Provider value={store}>{children}</HotelContext.Provider>;
}

export function useHotel() {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error("useHotel must be used within HotelProvider");
  return ctx;
}
