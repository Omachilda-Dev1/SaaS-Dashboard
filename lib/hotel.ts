import type { Guest, HotelState, ISODate, Reservation, Room, Settings } from "@/types/hotel";
import { addDays, diffDays, range } from "./dates";

export const ACTIVE = (r: Reservation) => r.status !== "cancelled" && r.status !== "no_show";

export const nights = (r: Pick<Reservation, "checkIn" | "checkOut">) => diffDays(r.checkIn, r.checkOut);

/** Does the reservation occupy a room on the night of `date`? */
export const occupiesNight = (r: Reservation, date: ISODate) =>
  ACTIVE(r) && r.checkIn <= date && date < r.checkOut;

export const overlaps = (aIn: ISODate, aOut: ISODate, bIn: ISODate, bOut: ISODate) => aIn < bOut && bIn < aOut;

export function money(amount: number, currency: Settings["currency"], opts: { compact?: boolean; cents?: boolean } = {}) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: opts.compact ? "compact" : "standard",
    maximumFractionDigits: opts.compact ? 1 : opts.cents ? 2 : 0,
    minimumFractionDigits: opts.cents && !opts.compact ? 2 : 0,
  }).format(amount);
}

export const pct = (v: number, digits = 0) => `${(v * 100).toFixed(digits)}%`;

export const guestName = (g?: Guest) => (g ? `${g.firstName} ${g.lastName}` : "Unknown guest");

export function sellableRooms(state: HotelState) {
  return state.rooms.filter((r) => r.hkStatus !== "out_of_order");
}

export interface DayStats {
  date: ISODate;
  roomsSold: number;
  occupancy: number;
  revenue: number;
  adr: number;
  revpar: number;
}

export function dayStats(state: HotelState, date: ISODate): DayStats {
  const total = state.rooms.length;
  let sold = 0;
  let revenue = 0;
  for (const r of state.reservations) {
    if (occupiesNight(r, date)) {
      sold++;
      revenue += r.rate;
    }
  }
  return {
    date,
    roomsSold: sold,
    occupancy: total ? sold / total : 0,
    revenue,
    adr: sold ? revenue / sold : 0,
    revpar: total ? revenue / total : 0,
  };
}

export function periodStats(state: HotelState, from: ISODate, days: number) {
  const list = range(from, days).map((d) => dayStats(state, d));
  const sold = list.reduce((s, d) => s + d.roomsSold, 0);
  const revenue = list.reduce((s, d) => s + d.revenue, 0);
  const available = state.rooms.length * days;
  return {
    days: list,
    roomsSold: sold,
    revenue,
    occupancy: available ? sold / available : 0,
    adr: sold ? revenue / sold : 0,
    revpar: available ? revenue / available : 0,
  };
}

/** Rooms of a type still sellable on a given night (counts unassigned bookings too). */
export function availabilityFor(state: HotelState, roomTypeId: string, date: ISODate) {
  const rooms = state.rooms.filter((r) => r.typeId === roomTypeId && r.hkStatus !== "out_of_order").length;
  const booked = state.reservations.filter((r) => r.roomTypeId === roomTypeId && occupiesNight(r, date)).length;
  return rooms - booked;
}

/** Minimum availability across the stay — what the guest can actually book. */
export function availabilityForStay(state: HotelState, roomTypeId: string, checkIn: ISODate, checkOut: ISODate, excludeId?: string) {
  const days = Math.max(1, diffDays(checkIn, checkOut));
  const s = excludeId ? { ...state, reservations: state.reservations.filter((r) => r.id !== excludeId) } : state;
  return Math.min(...range(checkIn, days).map((d) => availabilityFor(s, roomTypeId, d)));
}

/** Physical rooms free for the entire stay. */
export function freeRooms(state: HotelState, roomTypeId: string | null, checkIn: ISODate, checkOut: ISODate, excludeId?: string): Room[] {
  return state.rooms.filter(
    (room) =>
      (!roomTypeId || room.typeId === roomTypeId) &&
      room.hkStatus !== "out_of_order" &&
      !state.reservations.some(
        (r) => r.id !== excludeId && r.roomId === room.id && ACTIVE(r) && r.status !== "checked_out" && overlaps(r.checkIn, r.checkOut, checkIn, checkOut),
      ),
  );
}

export function nightlyRate(state: HotelState, roomTypeId: string, date: ISODate) {
  const key = `${roomTypeId}|${date}`;
  if (state.rateOverrides[key] != null) return state.rateOverrides[key];
  const rt = state.roomTypes.find((t) => t.id === roomTypeId);
  if (!rt) return 0;
  const weekend = [5, 6].includes(new Date(date + "T00:00:00").getDay());
  return Math.round(rt.baseRate * (weekend ? 1.15 : 1));
}

/** Demand-based price suggestion. Simple, explainable rules beat a black box for owners. */
export function suggestedRate(state: HotelState, roomTypeId: string, date: ISODate) {
  const rooms = state.rooms.filter((r) => r.typeId === roomTypeId).length || 1;
  const avail = availabilityFor(state, roomTypeId, date);
  const occ = 1 - avail / rooms;
  const current = nightlyRate(state, roomTypeId, date);
  let factor = 1;
  if (occ >= 0.9) factor = 1.2;
  else if (occ >= 0.75) factor = 1.1;
  else if (occ < 0.35) factor = 0.9;
  const rt = state.roomTypes.find((t) => t.id === roomTypeId)!;
  const weekend = [5, 6].includes(new Date(date + "T00:00:00").getDay());
  const suggested = Math.round((rt.baseRate * (weekend ? 1.15 : 1) * factor) / 5) * 5 - 1;
  // A sold-out night can't earn more from a price change, so don't suggest one
  const actionable = avail > 0 && Math.abs(suggested - current) >= 5;
  return { occ, avail, current, suggested, delta: suggested - current, actionable };
}

export function stayRateTotal(state: HotelState, roomTypeId: string, checkIn: ISODate, checkOut: ISODate) {
  return range(checkIn, Math.max(0, diffDays(checkIn, checkOut))).reduce((s, d) => s + nightlyRate(state, roomTypeId, d), 0);
}

export interface Folio {
  room: number;
  extras: number;
  tax: number;
  total: number;
  paid: number;
  balance: number;
}

export function folio(r: Reservation, taxRate: number): Folio {
  const room = r.rate * nights(r);
  const extras = r.charges.reduce((s, c) => s + c.amount, 0);
  const tax = ((room + extras) * taxRate) / 100;
  const total = room + extras + tax;
  const paid = r.payments.reduce((s, p) => s + p.amount, 0);
  const round = (n: number) => Math.round(n * 100) / 100;
  return { room, extras, tax: round(tax), total: round(total), paid: round(paid), balance: round(total - paid) };
}

export function inHouseRoomIds(state: HotelState) {
  return new Set(state.reservations.filter((r) => r.status === "checked_in" && r.roomId).map((r) => r.roomId!));
}

export function roomOccupant(state: HotelState, roomId: string) {
  return state.reservations.find((r) => r.roomId === roomId && r.status === "checked_in");
}

export function nextArrivalForRoom(state: HotelState, roomId: string, today: ISODate) {
  return state.reservations
    .filter((r) => r.roomId === roomId && r.status === "confirmed" && r.checkIn >= today)
    .sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0];
}

export function guestStats(state: HotelState, guestId: string) {
  const stays = state.reservations.filter((r) => r.guestId === guestId && ACTIVE(r));
  const done = stays.filter((r) => r.status === "checked_out" || r.status === "checked_in");
  const spend = done.reduce((s, r) => s + folio(r, state.settings.taxRate).total, 0);
  const last = [...stays].sort((a, b) => b.checkIn.localeCompare(a.checkIn))[0];
  return { stays: done.length, upcoming: stays.filter((r) => r.status === "confirmed").length, spend, last };
}

export type AlertLevel = "critical" | "warning" | "info";
export interface Alert {
  id: string;
  level: AlertLevel;
  title: string;
  detail: string;
  href: string;
}

/**
 * The owner's "what needs attention" list. Each rule maps to a real money or
 * guest-experience leak in day-to-day hotel operations.
 */
export function buildAlerts(state: HotelState, today: ISODate): Alert[] {
  const alerts: Alert[] = [];
  const arrivals = state.reservations.filter((r) => r.checkIn === today && r.status === "confirmed");

  const unassigned = state.reservations.filter((r) => r.status === "confirmed" && !r.roomId && r.checkIn <= addDays(today, 1));
  if (unassigned.length)
    alerts.push({ id: "unassigned", level: "warning", title: `${unassigned.length} arrival${unassigned.length > 1 ? "s" : ""} without a room`, detail: "Assign rooms before guests reach the desk.", href: "/reservations?view=unassigned" });

  const notReady = arrivals.filter((r) => {
    const room = state.rooms.find((x) => x.id === r.roomId);
    return room && (room.hkStatus === "dirty" || room.hkStatus === "out_of_order");
  });
  if (notReady.length)
    alerts.push({ id: "notready", level: "critical", title: `${notReady.length} arriving guest${notReady.length > 1 ? "s" : ""} assigned to dirty rooms`, detail: "Prioritise these rooms for housekeeping.", href: "/housekeeping" });

  const departuresOwing = state.reservations.filter((r) => r.checkOut === today && r.status === "checked_in" && folio(r, state.settings.taxRate).balance > 0.5);
  if (departuresOwing.length)
    alerts.push({ id: "owing", level: "warning", title: `${departuresOwing.length} departure${departuresOwing.length > 1 ? "s" : ""} with open balances`, detail: "Settle folios at check-out to avoid leakage.", href: "/billing" });

  const leftOwing = state.reservations.filter((r) => r.status === "checked_out" && folio(r, state.settings.taxRate).balance > 0.5);
  if (leftOwing.length)
    alerts.push({ id: "ar", level: "critical", title: `${leftOwing.length} checked-out guest${leftOwing.length > 1 ? "s" : ""} still owe money`, detail: "Follow up on unpaid folios in Billing.", href: "/billing?view=receivables" });

  const overdue = state.reservations.filter((r) => r.status === "checked_in" && r.checkOut < today);
  if (overdue.length)
    alerts.push({ id: "overdue", level: "warning", title: `${overdue.length} guest${overdue.length > 1 ? "s" : ""} past their departure date`, detail: "Check out or extend these stays.", href: "/reservations?view=inhouse" });

  const urgent = state.tickets.filter((t) => t.status !== "resolved" && (t.priority === "urgent" || t.priority === "high"));
  if (urgent.length)
    alerts.push({ id: "maint", level: urgent.some((t) => t.priority === "urgent") ? "critical" : "warning", title: `${urgent.length} high-priority maintenance issue${urgent.length > 1 ? "s" : ""}`, detail: "Unresolved issues lead to bad reviews and blocked rooms.", href: "/maintenance" });

  // Overbooking risk: any night in the next 14 with negative availability
  const overbooked = range(today, 14).flatMap((d) => state.roomTypes.filter((t) => availabilityFor(state, t.id, d) < 0).map((t) => ({ d, t })));
  if (overbooked.length)
    alerts.push({ id: "overbook", level: "critical", title: "Overbooking detected", detail: `${overbooked[0].t.name} is oversold on ${overbooked[0].d}.`, href: "/front-desk" });

  // Pricing opportunity
  const hot = range(addDays(today, 1), 13).filter((d) => dayStats(state, d).occupancy >= 0.85);
  if (hot.length)
    alerts.push({ id: "pricing", level: "info", title: `${hot.length} high-demand night${hot.length > 1 ? "s" : ""} ahead`, detail: "Occupancy is above 85%. Review suggested rates.", href: "/rates" });

  return alerts;
}

export function toCSV(rows: Record<string, string | number>[]) {
  if (!rows.length) return "";
  const head = Object.keys(rows[0]);
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head.join(","), ...rows.map((r) => head.map((h) => esc(r[h])).join(","))].join("\n");
}

export function downloadCSV(filename: string, rows: Record<string, string | number>[]) {
  const blob = new Blob([toCSV(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
