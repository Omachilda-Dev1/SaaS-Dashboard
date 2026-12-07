import type {
  Channel,
  Charge,
  ChargeCategory,
  Guest,
  HotelState,
  MaintenanceTicket,
  Payment,
  Reservation,
  Room,
  RoomType,
  Source,
  StaffMember,
} from "@/types/hotel";
import { addDays, isWeekend, todayISO } from "./dates";

export const STATE_VERSION = 4;

/** Small deterministic PRNG so the demo property looks the same on every machine. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ["Amara", "Liam", "Sofia", "Tunde", "Hannah", "Kwame", "Isabella", "Noah", "Zainab", "Lucas", "Chiamaka", "Mateo", "Emily", "Oluwaseun", "Grace", "Daniel", "Fatima", "Oliver", "Aisha", "James", "Yuki", "Elena", "Samuel", "Priya", "Ethan", "Ngozi", "Charlotte", "David", "Mei", "Thomas", "Adaeze", "Henry", "Leila", "Marcus", "Nia", "Felix", "Ava", "Kofi", "Ines", "Ruth"];
const LAST = ["Okafor", "Bennett", "Rossi", "Adeyemi", "Schmidt", "Mensah", "Garcia", "Walker", "Bello", "Martin", "Eze", "Fernandez", "Clarke", "Balogun", "Nakamura", "Dubois", "Hassan", "Turner", "Patel", "Nwosu", "Kim", "Moreau", "Owusu", "Silva", "Reid", "Ibrahim", "Fischer", "Lopez", "Chen", "Hughes"];
const COUNTRIES = ["Nigeria", "United Kingdom", "United States", "Ghana", "Germany", "France", "Kenya", "South Africa", "Italy", "Spain", "Japan", "Canada"];
const PREFS = ["High floor", "Quiet room", "Extra pillows", "Late check-out", "Airport pickup", "Vegetarian", "Feather-free bedding", "Near elevator", "Twin beds", "Early breakfast"];

export const SOURCE_LABEL: Record<Source, string> = {
  direct: "Direct / Website",
  booking: "Booking.com",
  expedia: "Expedia",
  airbnb: "Airbnb",
  corporate: "Corporate",
  walk_in: "Walk-in",
};

const roomTypes: RoomType[] = [
  { id: "rt_stq", code: "STQ", name: "Standard Queen", baseRate: 129, capacity: 2, bed: "1 Queen", sizeSqm: 22 },
  { id: "rt_twn", code: "TWN", name: "Superior Twin", baseRate: 149, capacity: 2, bed: "2 Singles", sizeSqm: 26 },
  { id: "rt_dlk", code: "DLK", name: "Deluxe King", baseRate: 169, capacity: 2, bed: "1 King", sizeSqm: 30 },
  { id: "rt_jrs", code: "JRS", name: "Junior Suite", baseRate: 249, capacity: 3, bed: "1 King + Sofa bed", sizeSqm: 42 },
  { id: "rt_exs", code: "EXS", name: "Executive Suite", baseRate: 389, capacity: 4, bed: "1 King + Lounge", sizeSqm: 64 },
];

// 12 rooms per floor across 4 floors = 48 keys
const floorPlan = ["rt_stq", "rt_stq", "rt_stq", "rt_stq", "rt_twn", "rt_twn", "rt_dlk", "rt_dlk", "rt_dlk", "rt_dlk", "rt_jrs", "rt_stq"];

const staff: StaffMember[] = [
  { id: "s_1", name: "Chioma Okafor", role: "owner", email: "chioma@marlowehotel.com", phone: "+234 803 555 0101", shift: "morning", active: true },
  { id: "s_2", name: "Daniel Reid", role: "manager", email: "daniel@marlowehotel.com", phone: "+234 803 555 0102", shift: "morning", active: true },
  { id: "s_3", name: "Ifeoma Nwosu", role: "front_desk", email: "ifeoma@marlowehotel.com", phone: "+234 803 555 0103", shift: "morning", active: true },
  { id: "s_4", name: "Marcus Hughes", role: "front_desk", email: "marcus@marlowehotel.com", phone: "+234 803 555 0104", shift: "evening", active: true },
  { id: "s_5", name: "Blessing Eze", role: "housekeeping", email: "blessing@marlowehotel.com", phone: "+234 803 555 0105", shift: "morning", active: true },
  { id: "s_6", name: "Rosa Fernandez", role: "housekeeping", email: "rosa@marlowehotel.com", phone: "+234 803 555 0106", shift: "morning", active: true },
  { id: "s_7", name: "Yaw Mensah", role: "housekeeping", email: "yaw@marlowehotel.com", phone: "+234 803 555 0107", shift: "morning", active: true },
  { id: "s_8", name: "Peter Balogun", role: "maintenance", email: "peter@marlowehotel.com", phone: "+234 803 555 0108", shift: "morning", active: true },
  { id: "s_9", name: "Grace Owusu", role: "front_desk", email: "grace@marlowehotel.com", phone: "+234 803 555 0109", shift: "night", active: true },
];

export function buildSeed(): HotelState {
  const rand = mulberry32(20261207);
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const int = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
  const today = todayISO();
  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();

  // Rooms
  const rooms: Room[] = [];
  for (let floor = 1; floor <= 4; floor++) {
    floorPlan.forEach((typeId, i) => {
      const t = floor === 4 && (i === 10 || i === 11) ? "rt_exs" : typeId;
      rooms.push({
        id: `r_${floor}${String(i + 1).padStart(2, "0")}`,
        number: `${floor}${String(i + 1).padStart(2, "0")}`,
        floor,
        typeId: t,
        hkStatus: "clean",
        assignedTo: null,
      });
    });
  }

  // Guests
  const guests: Guest[] = Array.from({ length: 160 }, (_, i) => {
    const firstName = FIRST[i % FIRST.length];
    const lastName = LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length];
    const prefs = rand() < 0.55 ? Array.from(new Set([pick(PREFS), pick(PREFS)])).slice(0, int(1, 2)) : [];
    return {
      id: `g_${i + 1}`,
      firstName,
      lastName,
      email: `${firstName}.${lastName}${i}`.toLowerCase() + "@example.com",
      phone: `+${int(1, 254)} ${int(200, 999)} ${int(100, 999)} ${int(1000, 9999)}`,
      country: pick(COUNTRIES),
      vip: rand() < 0.08,
      preferences: prefs,
      notes: "",
      createdAt: addDays(today, -int(30, 900)),
    };
  });
  // Repeat guests are more likely to be picked
  const guestPool = [...guests, ...guests.slice(0, 40), ...guests.slice(0, 15)];

  const rateFor = (typeId: string, date: string) => {
    const base = roomTypes.find((t) => t.id === typeId)!.baseRate;
    return Math.round(base * (isWeekend(date) ? 1.15 : 1));
  };

  const sourceWeights: [Source, number][] = [
    ["direct", 0.3],
    ["booking", 0.3],
    ["expedia", 0.14],
    ["airbnb", 0.08],
    ["corporate", 0.12],
    ["walk_in", 0.06],
  ];
  const pickSource = (): Source => {
    let r = rand();
    for (const [s, w] of sourceWeights) {
      if ((r -= w) <= 0) return s;
    }
    return "direct";
  };

  const reservations: Reservation[] = [];
  let seq = 1040;
  const mkCode = () => `MRL-${seq++}`;

  const extraCatalog: [ChargeCategory, string, number, number][] = [
    ["fnb", "Restaurant dinner", 35, 140],
    ["fnb", "Room service", 18, 60],
    ["fnb", "Bar tab", 15, 90],
    ["spa", "Spa treatment", 60, 180],
    ["minibar", "Minibar", 8, 45],
    ["laundry", "Laundry service", 12, 40],
    ["parking", "Valet parking", 20, 20],
  ];

  const START = -95;
  const END = 75;
  rooms.forEach((room) => {
    let cursor = START + int(0, 4);
    while (cursor < END) {
      // Busier near today and into the next fortnight; quieter further out
      const dist = cursor < 0 ? 0.18 : cursor < 14 ? 0.12 : 0.45 + cursor / 140;
      if (rand() < dist) {
        cursor += int(1, 3);
        continue;
      }
      const nights = rand() < 0.45 ? int(1, 2) : int(3, 6);
      const checkIn = addDays(today, cursor);
      const checkOut = addDays(today, cursor + nights);
      const source = pickSource();
      const guest = pick(guestPool);
      const rate = Math.round(rateFor(room.typeId, checkIn) * (source === "corporate" ? 0.88 : 1) * (0.95 + rand() * 0.12));
      const leadTime = int(1, 60);

      let status: Reservation["status"] = "confirmed";
      const ciRel = cursor;
      const coRel = cursor + nights;
      if (coRel < 0) status = "checked_out";
      else if (coRel === 0) status = rand() < 0.35 ? "checked_out" : "checked_in";
      else if (ciRel < 0) status = "checked_in";
      else if (ciRel === 0) status = rand() < 0.3 ? "checked_in" : "confirmed";

      if (status === "checked_out" && rand() < 0.03) status = "no_show";

      const res: Reservation = {
        id: `res_${seq}`,
        code: mkCode(),
        guestId: guest.id,
        roomTypeId: room.typeId,
        roomId: room.id,
        checkIn,
        checkOut,
        adults: int(1, Math.min(2, roomTypes.find((t) => t.id === room.typeId)!.capacity)),
        children: rand() < 0.15 ? 1 : 0,
        status,
        source,
        rate,
        createdAt: addDays(checkIn, -leadTime),
        notes: rand() < 0.1 ? pick(["Anniversary — arrange flowers", "Arriving late, after 11pm", "Requested crib", "Business traveller, needs invoice", "Celebrating birthday"]) : "",
        charges: [],
        payments: [],
      };

      // Incidentals on stays that have started
      if (status === "checked_in" || status === "checked_out") {
        const elapsed = Math.min(nights, Math.max(1, -ciRel));
        const n = int(0, elapsed + 1);
        for (let i = 0; i < n; i++) {
          const [category, description, lo, hi] = pick(extraCatalog);
          const c: Charge = {
            id: `ch_${seq}_${i}`,
            date: addDays(checkIn, Math.min(i, elapsed - 1)),
            description,
            category,
            amount: int(lo, hi),
          };
          res.charges.push(c);
        }
      }
      reservations.push(res);
      cursor += nights + (rand() < 0.65 ? 0 : int(1, 2));
    }
  });

  // Payments: settle according to status
  const taxRate = 7.5;
  reservations.forEach((r, i) => {
    const nights = (new Date(r.checkOut).getTime() - new Date(r.checkIn).getTime()) / 86_400_000;
    const total = (r.rate * nights + r.charges.reduce((s, c) => s + c.amount, 0)) * (1 + taxRate / 100);
    const method: Payment["method"] = r.source === "expedia" || r.source === "booking" ? (i % 3 === 0 ? "ota_collect" : "card") : i % 4 === 0 ? "transfer" : i % 5 === 0 ? "cash" : "card";
    const pay = (amount: number, date: string): Payment => ({
      id: `p_${r.id}_${r.payments.length}`,
      date,
      method,
      amount: Math.round(amount * 100) / 100,
      reference: method === "transfer" ? `TRF${100000 + i}` : undefined,
    });
    if (r.status === "checked_out") {
      // A handful of departed guests still owe money — the classic leakage problem
      if (i % 37 === 0 && r.checkOut >= addDays(today, -21)) r.payments.push(pay(total * 0.6, r.checkIn));
      else r.payments.push(pay(total, r.checkOut));
    } else if (r.status === "checked_in") {
      r.payments.push(pay(i % 6 === 0 ? r.rate : r.rate * Math.min(nights, 2), r.checkIn));
    } else if (r.status === "confirmed") {
      if (r.source === "direct" && i % 2 === 0) r.payments.push(pay(r.rate, r.createdAt));
    }
  });

  // Leave some upcoming bookings unassigned (OTA bookings typically arrive without a room)
  reservations
    .filter((r) => r.status === "confirmed" && r.checkIn >= today && r.checkIn <= addDays(today, 4))
    .forEach((r, i) => {
      if (i % 4 === 1) r.roomId = null;
    });

  // A few cancellations (don't occupy inventory)
  for (let i = 0; i < 26; i++) {
    const rt = pick(roomTypes);
    const ciRel = int(-60, 40);
    const nights = int(1, 4);
    const checkIn = addDays(today, ciRel);
    reservations.push({
      id: `res_c${i}`,
      code: mkCode(),
      guestId: pick(guests).id,
      roomTypeId: rt.id,
      roomId: null,
      checkIn,
      checkOut: addDays(checkIn, nights),
      adults: 2,
      children: 0,
      status: "cancelled",
      source: pickSource(),
      rate: rt.baseRate,
      createdAt: addDays(checkIn, -int(5, 40)),
      notes: "",
      charges: [],
      payments: [],
    });
  }

  // Housekeeping status reflects the state of the house this morning
  rooms.forEach((room, i) => {
    const inHouse = reservations.find((r) => r.roomId === room.id && r.status === "checked_in");
    const departedToday = reservations.find((r) => r.roomId === room.id && r.status === "checked_out" && r.checkOut === today);
    if (departedToday) room.hkStatus = "dirty";
    else if (inHouse) room.hkStatus = i % 3 === 0 ? "dirty" : "clean";
    else room.hkStatus = i % 7 === 0 ? "dirty" : i % 2 === 0 ? "inspected" : "clean";
  });
  const hk = staff.filter((s) => s.role === "housekeeping");
  rooms.forEach((room) => {
    room.assignedTo = room.hkStatus === "dirty" ? hk[room.floor % hk.length].id : null;
  });

  // Maintenance: one room out of order (vacant one), plus open tickets
  const vacant = rooms.filter((r) => !reservations.some((x) => x.roomId === r.id && x.status !== "cancelled" && x.checkIn <= addDays(today, 3) && x.checkOut > today));
  const oooRoom = vacant[0];
  if (oooRoom) oooRoom.hkStatus = "out_of_order";
  const tickets: MaintenanceTicket[] = [
    { id: "t_1", roomId: oooRoom?.id ?? null, area: "Bathroom", title: "Water leak under sink — ceiling below stained", priority: "urgent", status: "in_progress", assignedTo: "s_8", blocksRoom: true, createdAt: addDays(today, -1) },
    { id: "t_2", roomId: rooms[14].id, area: "HVAC", title: "AC unit noisy at night, guest complained", priority: "high", status: "open", assignedTo: null, blocksRoom: false, createdAt: today },
    { id: "t_3", roomId: rooms[27].id, area: "Electrical", title: "Bedside lamp not working", priority: "low", status: "open", assignedTo: "s_8", blocksRoom: false, createdAt: addDays(today, -2) },
    { id: "t_4", roomId: null, area: "Lobby", title: "Main entrance automatic door sticking", priority: "medium", status: "open", assignedTo: null, blocksRoom: false, createdAt: addDays(today, -3) },
    { id: "t_5", roomId: rooms[33].id, area: "TV / Wi-Fi", title: "Smart TV not connecting to Wi-Fi", priority: "medium", status: "in_progress", assignedTo: "s_8", blocksRoom: false, createdAt: addDays(today, -1) },
    { id: "t_6", roomId: rooms[5].id, area: "Plumbing", title: "Shower pressure low", priority: "medium", status: "resolved", assignedTo: "s_8", blocksRoom: false, createdAt: addDays(today, -6), resolvedAt: addDays(today, -5) },
    { id: "t_7", roomId: null, area: "Kitchen", title: "Walk-in fridge temperature alarm", priority: "high", status: "resolved", assignedTo: "s_8", blocksRoom: false, createdAt: addDays(today, -9), resolvedAt: addDays(today, -9) },
  ];

  const channels: Channel[] = [
    { id: "direct", name: SOURCE_LABEL.direct, connected: true, commission: 0, lastSync: hoursAgo(0.05) },
    { id: "booking", name: SOURCE_LABEL.booking, connected: true, commission: 15, lastSync: hoursAgo(0.1) },
    { id: "expedia", name: SOURCE_LABEL.expedia, connected: true, commission: 18, lastSync: hoursAgo(0.2) },
    { id: "airbnb", name: SOURCE_LABEL.airbnb, connected: true, commission: 14, lastSync: hoursAgo(0.4) },
    { id: "corporate", name: SOURCE_LABEL.corporate, connected: true, commission: 0, lastSync: hoursAgo(2) },
    { id: "walk_in", name: SOURCE_LABEL.walk_in, connected: true, commission: 0, lastSync: hoursAgo(0) },
  ];

  return {
    version: STATE_VERSION,
    seededOn: today,
    settings: {
      propertyName: "The Marlowe Hotel",
      address: "14 Admiralty Way, Lekki Phase 1, Lagos",
      currency: "USD",
      taxRate,
      checkInTime: "14:00",
      checkOutTime: "11:00",
      smartPricing: true,
    },
    roomTypes,
    rooms,
    guests,
    reservations,
    tickets,
    staff,
    channels,
    rateOverrides: {},
    stopSell: {},
    activity: [
      { id: "a_1", at: hoursAgo(0.3), actor: "Booking.com", text: "New booking MRL-1201 synced (Deluxe King, 3 nights)", kind: "reservation" },
      { id: "a_2", at: hoursAgo(0.8), actor: "Blessing Eze", text: "Room 104 marked clean", kind: "housekeeping" },
      { id: "a_3", at: hoursAgo(1.5), actor: "Ifeoma Nwosu", text: "Payment recorded on MRL-1188", kind: "payment" },
      { id: "a_4", at: hoursAgo(3), actor: "Peter Balogun", text: "Started work on leak ticket", kind: "maintenance" },
      { id: "a_5", at: hoursAgo(5), actor: "System", text: "Night audit completed — rates pushed to 4 channels", kind: "system" },
    ],
  };
}

/** Moves every date in a saved state forward so the demo stays "live" on later days. */
export function rebaseState(state: HotelState, today: string): HotelState {
  const delta = Math.round((new Date(today).getTime() - new Date(state.seededOn).getTime()) / 86_400_000);
  if (!delta) return state;
  const s = (d: string) => addDays(d, delta);
  const shiftKeyed = <T,>(obj: Record<string, T>) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => {
      const [t, d] = k.split("|");
      return [`${t}|${s(d)}`, v];
    }));
  return {
    ...state,
    seededOn: today,
    guests: state.guests.map((g) => ({ ...g, createdAt: s(g.createdAt) })),
    reservations: state.reservations.map((r) => ({
      ...r,
      checkIn: s(r.checkIn),
      checkOut: s(r.checkOut),
      createdAt: s(r.createdAt),
      charges: r.charges.map((c) => ({ ...c, date: s(c.date) })),
      payments: r.payments.map((p) => ({ ...p, date: s(p.date) })),
    })),
    tickets: state.tickets.map((t) => ({ ...t, createdAt: s(t.createdAt), resolvedAt: t.resolvedAt && s(t.resolvedAt) })),
    rateOverrides: shiftKeyed(state.rateOverrides),
    stopSell: shiftKeyed(state.stopSell),
  };
}
