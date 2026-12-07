import type { StaffRole } from "@/types/hotel";

export type Module =
  | "dashboard"
  | "front-desk"
  | "reservations"
  | "guests"
  | "rooms"
  | "housekeeping"
  | "maintenance"
  | "rates"
  | "billing"
  | "reports"
  | "staff"
  | "settings";

export const ROLE_LABEL: Record<StaffRole, string> = {
  owner: "Owner",
  manager: "General Manager",
  front_desk: "Front Desk",
  housekeeping: "Housekeeping",
  maintenance: "Maintenance",
};

/** Who can open what. Owners see money; housekeepers see their board, not guest folios. */
export const ACCESS: Record<StaffRole, Module[]> = {
  owner: ["dashboard", "front-desk", "reservations", "guests", "rooms", "housekeeping", "maintenance", "rates", "billing", "reports", "staff", "settings"],
  manager: ["dashboard", "front-desk", "reservations", "guests", "rooms", "housekeeping", "maintenance", "rates", "billing", "reports", "staff"],
  front_desk: ["dashboard", "front-desk", "reservations", "guests", "rooms", "housekeeping", "maintenance", "billing"],
  housekeeping: ["housekeeping", "maintenance"],
  maintenance: ["maintenance", "rooms"],
};

export const MODULE_LABEL: Record<Module, string> = {
  dashboard: "Today",
  "front-desk": "Front desk",
  reservations: "Reservations",
  guests: "Guests",
  rooms: "Rooms",
  housekeeping: "Housekeeping",
  maintenance: "Maintenance",
  rates: "Rates & channels",
  billing: "Billing",
  reports: "Reports",
  staff: "Staff & access",
  settings: "Settings",
};

export function canAccess(role: StaffRole | undefined, path: string) {
  if (!role) return false;
  const mod = (path.split("/")[1] || "dashboard") as Module;
  return ACCESS[role].includes(mod);
}

export function homeFor(role: StaffRole) {
  return "/" + ACCESS[role][0];
}
