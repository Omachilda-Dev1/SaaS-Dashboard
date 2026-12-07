"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BedDouble,
  BookOpenCheck,
  CalendarRange,
  Contact,
  Home,
  LogOut,
  Receipt,
  Settings,
  ShieldCheck,
  Sparkles,
  Tags,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useHotel } from "@/context/HotelContext";
import { ACCESS, MODULE_LABEL, ROLE_LABEL, type Module } from "@/lib/permissions";
import { Avatar } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { todayISO } from "@/lib/dates";

const ICONS: Record<Module, LucideIcon> = {
  dashboard: Home,
  "front-desk": CalendarRange,
  reservations: BookOpenCheck,
  guests: Contact,
  rooms: BedDouble,
  housekeeping: Sparkles,
  maintenance: Wrench,
  rates: Tags,
  billing: Receipt,
  reports: BarChart3,
  staff: ShieldCheck,
  settings: Settings,
};

const GROUPS: { label: string; items: Module[] }[] = [
  { label: "", items: ["dashboard"] },
  { label: "Front office", items: ["front-desk", "reservations", "guests"] },
  { label: "Operations", items: ["rooms", "housekeeping", "maintenance"] },
  { label: "Revenue", items: ["rates", "billing", "reports"] },
  { label: "Admin", items: ["staff", "settings"] },
];

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="h-8 w-8 rounded-lg bg-primary text-primary-fg flex items-center justify-center">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M4 20V9l8-5 8 5v11" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M9 20v-6h6v6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
      <span className="font-semibold tracking-tight text-[15px]">Innflow</span>
    </div>
  );
}

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { state, ready } = useHotel();
  const allowed = user ? ACCESS[user.role] : [];

  // Live counts in the nav, so staff know where work is waiting
  const today = todayISO();
  const counts: Partial<Record<Module, number>> = ready
    ? {
        "front-desk": state.reservations.filter((r) => (r.checkIn === today && r.status === "confirmed") || (r.checkOut <= today && r.status === "checked_in")).length,
        housekeeping: state.rooms.filter((r) => r.hkStatus === "dirty").length,
        maintenance: state.tickets.filter((t) => t.status !== "resolved").length,
      }
    : {};

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 h-14 flex items-center border-b border-border shrink-0">
        <Logo />
      </div>

      <div className="px-3 pt-3">
        <div className="rounded-lg border border-border bg-card px-3 py-2">
          <div className="text-2xs uppercase tracking-wide text-fg-muted">Property</div>
          <div className="text-sm font-medium truncate">{ready ? state.settings.propertyName : "…"}</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto scroll-thin px-3 py-3 space-y-4" aria-label="Main">
        {GROUPS.map((g) => {
          const items = g.items.filter((m) => allowed.includes(m));
          if (!items.length) return null;
          return (
            <div key={g.label || "home"}>
              {g.label && <div className="px-2 mb-1 text-2xs font-medium uppercase tracking-wide text-fg-muted">{g.label}</div>}
              <ul className="space-y-0.5">
                {items.map((m) => {
                  const href = `/${m}`;
                  const active = pathname === href || pathname.startsWith(href + "/");
                  const Icon = ICONS[m];
                  const count = counts[m];
                  return (
                    <li key={m}>
                      <Link
                        href={href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center gap-2.5 h-8 px-2 rounded-md text-[13px] font-medium transition-colors",
                          active ? "bg-card text-fg shadow-card border border-border" : "text-fg-muted hover:text-fg hover:bg-muted border border-transparent",
                        )}
                      >
                        <Icon size={16} className={active ? "text-fg" : "text-fg-muted"} />
                        <span className="flex-1">{MODULE_LABEL[m]}</span>
                        {!!count && <span className="text-2xs tnum text-fg-muted bg-muted rounded px-1.5 py-px">{count}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {user && (
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2.5 px-1">
            <Avatar name={user.name} />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{user.name}</div>
              <div className="text-xs text-fg-muted truncate">{ROLE_LABEL[user.role]}</div>
            </div>
            <button onClick={logout} className="p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-muted" aria-label="Sign out" title="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
