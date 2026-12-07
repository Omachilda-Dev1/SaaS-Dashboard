import type { HotelState, Reservation, Room } from "@/types/hotel";

export type Occupancy = "arrival" | "departure" | "turnover" | "stayover" | "vacant" | "ooo";

export const OCC_LABEL: Record<Occupancy, string> = {
  arrival: "Arriving today",
  departure: "Departing today",
  turnover: "Departure + arrival",
  stayover: "Stayover",
  vacant: "Vacant",
  ooo: "Out of order",
};

export interface RoomContext {
  room: Room;
  occupant?: Reservation;
  arrival?: Reservation;
  departure?: Reservation;
  occ: Occupancy;
  /** Lower = clean sooner */
  priority: number;
}

export function roomContext(state: HotelState, room: Room, today: string): RoomContext {
  const occupant = state.reservations.find((r) => r.roomId === room.id && r.status === "checked_in");
  const arrival = state.reservations.find((r) => r.roomId === room.id && r.status === "confirmed" && r.checkIn === today);
  const departure = state.reservations.find((r) => r.roomId === room.id && r.checkOut === today && (r.status === "checked_in" || r.status === "checked_out"));
  let occ: Occupancy = "vacant";
  if (room.hkStatus === "out_of_order") occ = "ooo";
  else if (departure && arrival) occ = "turnover";
  else if (arrival) occ = "arrival";
  else if (departure) occ = "departure";
  else if (occupant) occ = "stayover";

  const base: Record<Occupancy, number> = { turnover: 0, arrival: 1, departure: 2, stayover: 3, vacant: 4, ooo: 9 };
  const vip = [arrival, occupant].some((r) => r && state.guests.find((g) => g.id === r.guestId)?.vip);
  // Departed rooms (guest gone) can be cleaned straight away, so they rank ahead of rooms still occupied.
  const gone = departure?.status === "checked_out" ? -0.5 : 0;
  return { room, occupant, arrival, departure, occ, priority: base[occ] + gone - (vip ? 0.25 : 0) };
}
