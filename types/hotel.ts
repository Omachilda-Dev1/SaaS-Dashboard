/** ISO calendar date, "YYYY-MM-DD". All stay dates are nights, checkOut is exclusive. */
export type ISODate = string;

export type HKStatus = "clean" | "inspected" | "dirty" | "out_of_order";

export type ReservationStatus =
  | "confirmed"
  | "checked_in"
  | "checked_out"
  | "cancelled"
  | "no_show";

export type Source = "direct" | "booking" | "expedia" | "airbnb" | "corporate" | "walk_in";

export type StaffRole = "owner" | "manager" | "front_desk" | "housekeeping" | "maintenance";

export interface RoomType {
  id: string;
  code: string;
  name: string;
  baseRate: number;
  capacity: number;
  bed: string;
  sizeSqm: number;
}

export interface Room {
  id: string;
  number: string;
  floor: number;
  typeId: string;
  hkStatus: HKStatus;
  assignedTo: string | null; // housekeeper staff id
  note?: string;
}

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  vip: boolean;
  preferences: string[];
  notes: string;
  createdAt: ISODate;
}

export type ChargeCategory = "fnb" | "spa" | "minibar" | "laundry" | "parking" | "other";

export interface Charge {
  id: string;
  date: ISODate;
  description: string;
  category: ChargeCategory;
  amount: number;
}

export type PaymentMethod = "card" | "cash" | "transfer" | "ota_collect";

export interface Payment {
  id: string;
  date: ISODate;
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface Reservation {
  id: string;
  code: string;
  guestId: string;
  roomTypeId: string;
  roomId: string | null;
  checkIn: ISODate;
  checkOut: ISODate;
  adults: number;
  children: number;
  status: ReservationStatus;
  source: Source;
  /** Nightly room rate, pre-tax */
  rate: number;
  createdAt: ISODate;
  notes: string;
  charges: Charge[];
  payments: Payment[];
}

export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "resolved";

export interface MaintenanceTicket {
  id: string;
  roomId: string | null;
  area: string;
  title: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string | null;
  blocksRoom: boolean;
  createdAt: ISODate;
  resolvedAt?: ISODate;
}

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  email: string;
  phone: string;
  shift: "morning" | "evening" | "night";
  active: boolean;
}

export interface Channel {
  id: Source;
  name: string;
  connected: boolean;
  commission: number; // percent
  lastSync: string; // ISO datetime
}

export interface Settings {
  propertyName: string;
  address: string;
  currency: "USD" | "EUR" | "GBP" | "NGN" | "KES" | "ZAR";
  taxRate: number; // percent
  checkInTime: string;
  checkOutTime: string;
  smartPricing: boolean;
}

export interface ActivityEntry {
  id: string;
  at: string; // ISO datetime
  actor: string;
  text: string;
  kind: "reservation" | "payment" | "housekeeping" | "maintenance" | "rates" | "system";
}

export interface HotelState {
  version: number;
  seededOn: ISODate;
  settings: Settings;
  roomTypes: RoomType[];
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  tickets: MaintenanceTicket[];
  staff: StaffMember[];
  channels: Channel[];
  /** key `${roomTypeId}|${date}` -> nightly rate override */
  rateOverrides: Record<string, number>;
  /** key `${roomTypeId}|${date}` -> closed to sale */
  stopSell: Record<string, boolean>;
  activity: ActivityEntry[];
}

export interface AppUser {
  name: string;
  email: string;
  role: StaffRole;
}
