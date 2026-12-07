"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Bell, Menu, Moon, Plus, Search, Sun, AlertTriangle, Info, AlertOctagon } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { useAuth } from "@/context/AuthContext";
import { buildAlerts, guestName } from "@/lib/hotel";
import { fmtDate, fmtDateLong, todayISO } from "@/lib/dates";
import { ROLE_LABEL } from "@/lib/permissions";
import { Button } from "@/components/ui/Button";
import { ResStatusBadge } from "@/components/ui/Badge";
import type { StaffRole } from "@/types/hotel";
import { cn } from "@/lib/utils";

function useClickAway(ref: React.RefObject<HTMLElement>, onAway: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && onAway();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, onAway]);
}

export default function Navbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { theme, setTheme } = useTheme();
  const { state, ready } = useHotel();
  const { user, switchRole } = useAuth();
  const { openReservation, newReservation } = useUI();
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useClickAway(searchRef, () => setSearchOpen(false));
  useClickAway(bellRef, () => setBellOpen(false));

  const today = todayISO();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && (theme === "dark" || (theme === "system" && document.documentElement.classList.contains("dark")));
  const canBook = user && ["owner", "manager", "front_desk"].includes(user.role);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const alerts = useMemo(() => (ready && canBook ? buildAlerts(state, today) : []), [state, ready, today, canBook]);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!ready || term.length < 2) return [];
    const guestsById = new Map(state.guests.map((g) => [g.id, g]));
    const roomsById = new Map(state.rooms.map((r) => [r.id, r]));
    return state.reservations
      .filter((r) => {
        const g = guestsById.get(r.guestId);
        const room = r.roomId ? roomsById.get(r.roomId) : undefined;
        return `${r.code} ${guestName(g)} ${g?.phone} ${g?.email} ${room ? "room " + room.number : ""}`.toLowerCase().includes(term);
      })
      .sort((a, b) => Math.abs(new Date(a.checkIn).getTime() - Date.now()) - Math.abs(new Date(b.checkIn).getTime() - Date.now()))
      .slice(0, 7)
      .map((r) => ({ r, g: guestsById.get(r.guestId), room: r.roomId ? roomsById.get(r.roomId) : undefined }));
  }, [q, state, ready]);

  const levelIcon = { critical: AlertOctagon, warning: AlertTriangle, info: Info };
  const levelColor = { critical: "text-bad", warning: "text-warn", info: "text-info" };

  return (
    <header className="h-14 border-b border-border bg-bg/80 backdrop-blur flex items-center gap-3 px-4 lg:px-6 shrink-0 sticky top-0 z-40">
      <button onClick={onMenuClick} className="p-1.5 -ml-1.5 rounded-md hover:bg-muted md:hidden" aria-label="Open menu">
        <Menu size={20} />
      </button>

      <div className="hidden lg:block text-sm text-fg-muted whitespace-nowrap">{fmtDateLong(today)}</div>

      {canBook && (
        <div ref={searchRef} className="relative flex-1 max-w-md lg:ml-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => { setQ(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search guest, booking code, phone, room…"
            className="w-full h-9 rounded-lg border border-border bg-card pl-9 pr-12 text-sm placeholder:text-fg-muted/70 focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
            aria-label="Search reservations"
          />
          <kbd className="hidden sm:block absolute right-2.5 top-1/2 -translate-y-1/2 text-2xs text-fg-muted border border-border rounded px-1.5 bg-subtle">Ctrl K</kbd>
          {searchOpen && q.trim().length >= 2 && (
            <div className="absolute mt-1.5 w-full rounded-xl border border-border bg-card shadow-pop py-1.5 animate-fade-in">
              {results.length === 0 ? (
                <div className="px-3 py-6 text-center text-sm text-fg-muted">No reservations match “{q}”</div>
              ) : (
                results.map(({ r, g, room }) => (
                  <button
                    key={r.id}
                    onClick={() => { openReservation(r.id); setSearchOpen(false); setQ(""); }}
                    className="w-full text-left px-3 py-2 hover:bg-muted flex items-center gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate">{guestName(g)}</div>
                      <div className="text-xs text-fg-muted">{r.code} · {fmtDate(r.checkIn)} → {fmtDate(r.checkOut)}{room ? ` · Room ${room.number}` : ""}</div>
                    </div>
                    <ResStatusBadge status={r.status} />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}

      <div className="ml-auto flex items-center gap-1.5">
        {/* Demo helper: preview the product as different staff roles */}
        {user && (
          <select
            value={user.role}
            onChange={(e) => switchRole(e.target.value as StaffRole)}
            className="hidden xl:block h-8 rounded-md border border-border bg-card px-2 text-xs text-fg-muted"
            aria-label="Preview as role"
            title="Preview the app as another role"
          >
            {(Object.keys(ROLE_LABEL) as StaffRole[]).map((r) => <option key={r} value={r}>View as: {ROLE_LABEL[r]}</option>)}
          </select>
        )}

        <button onClick={() => setTheme(isDark ? "light" : "dark")} className="p-2 rounded-md text-fg-muted hover:text-fg hover:bg-muted" aria-label="Toggle theme">
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {canBook && (
          <div ref={bellRef} className="relative">
            <button onClick={() => setBellOpen((o) => !o)} className="relative p-2 rounded-md text-fg-muted hover:text-fg hover:bg-muted" aria-label={`${alerts.length} alerts`}>
              <Bell size={17} />
              {alerts.length > 0 && <span className="absolute top-1 right-1 min-w-[15px] h-[15px] rounded-full bg-bad-bg text-white text-[10px] font-semibold flex items-center justify-center px-1 tnum">{alerts.length}</span>}
            </button>
            {bellOpen && (
              <div className="absolute right-0 mt-1.5 w-[340px] rounded-xl border border-border bg-card shadow-pop animate-fade-in">
                <div className="px-4 py-3 border-b border-border text-sm font-semibold">Needs attention</div>
                <div className="max-h-[360px] overflow-y-auto scroll-thin py-1">
                  {alerts.length === 0 && <div className="px-4 py-8 text-center text-sm text-fg-muted">All clear. Nothing needs you right now.</div>}
                  {alerts.map((a) => {
                    const Icon = levelIcon[a.level];
                    return (
                      <Link key={a.id} href={a.href} onClick={() => setBellOpen(false)} className="flex gap-3 px-4 py-2.5 hover:bg-muted">
                        <Icon size={16} className={cn("shrink-0 mt-0.5", levelColor[a.level])} />
                        <div>
                          <div className="text-sm font-medium">{a.title}</div>
                          <div className="text-xs text-fg-muted">{a.detail}</div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {canBook && (
          <Button variant="primary" size="sm" onClick={() => newReservation()} className="ml-1">
            <Plus size={15} /> <span className="hidden sm:inline">New booking</span>
          </Button>
        )}
      </div>
    </header>
  );
}
