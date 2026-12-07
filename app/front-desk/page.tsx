"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { PageHeader, Segmented } from "@/components/ui/misc";
import { addDays, diffDays, fmtDate, isWeekend, range, todayISO, weekday } from "@/lib/dates";
import { ACTIVE, availabilityFor, guestName, nights } from "@/lib/hotel";
import type { Reservation } from "@/types/hotel";
import { cn } from "@/lib/utils";

const CELL = 76;
const LABEL = 132;

const barStyle: Record<string, string> = {
  confirmed: "bg-accent/15 text-fg border-l-[3px] border-accent hover:bg-accent/25",
  checked_in: "bg-good-bg/20 text-fg border-l-[3px] border-good-bg hover:bg-good-bg/30",
  checked_out: "bg-muted text-fg-muted border-l-[3px] border-fg-muted/40 hover:bg-border",
};

export default function FrontDeskPage() {
  const { state } = useHotel();
  const { openReservation, newReservation } = useUI();
  const today = todayISO();
  const [start, setStart] = useState(addDays(today, -2));
  const [days, setDays] = useState<"14" | "21" | "30">("14");
  const [typeFilter, setTypeFilter] = useState("all");
  const n = Number(days);
  const end = addDays(start, n);
  const dates = range(start, n);

  const byRoom = useMemo(() => {
    const m = new Map<string, Reservation[]>();
    for (const r of state.reservations) {
      if (!r.roomId || !ACTIVE(r) || r.checkOut <= start || r.checkIn >= end) continue;
      const list = m.get(r.roomId) ?? [];
      list.push(r);
      m.set(r.roomId, list);
    }
    return m;
  }, [state.reservations, start, end]);

  const unassigned = state.reservations.filter((r) => !r.roomId && r.status === "confirmed" && r.checkOut > start && r.checkIn < end);
  const guests = useMemo(() => new Map(state.guests.map((g) => [g.id, g])), [state.guests]);
  const types = state.roomTypes.filter((t) => typeFilter === "all" || t.id === typeFilter);

  return (
    <div>
      <PageHeader
        title="Front desk"
        description="Every room, every night. Click a booking to open it, or an empty night to book it."
        actions={
          <>
            <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-8 w-44 text-[13px]" aria-label="Room type">
              <option value="all">All room types</option>
              {state.roomTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <Segmented value={days} onChange={setDays} options={[{ value: "14", label: "2 wk" }, { value: "21", label: "3 wk" }, { value: "30", label: "30 d" }]} />
            <div className="flex items-center">
              <Button size="sm" variant="secondary" className="rounded-r-none" onClick={() => setStart(addDays(start, -7))} aria-label="Previous week"><ChevronLeft size={15} /></Button>
              <Button size="sm" variant="secondary" className="rounded-none border-x-0" onClick={() => setStart(addDays(today, -2))}>Today</Button>
              <Button size="sm" variant="secondary" className="rounded-l-none" onClick={() => setStart(addDays(start, 7))} aria-label="Next week"><ChevronRight size={15} /></Button>
            </div>
          </>
        }
      />

      {unassigned.length > 0 && (
        <Card className="mb-4 px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium mb-2"><Inbox size={15} className="text-warn" /> Unassigned bookings <span className="text-fg-muted font-normal">· {unassigned.length}</span></div>
          <div className="flex gap-2 overflow-x-auto scroll-thin pb-1">
            {unassigned.sort((a, b) => a.checkIn.localeCompare(b.checkIn)).map((r) => (
              <button key={r.id} onClick={() => openReservation(r.id)} className="shrink-0 text-left rounded-lg border border-dashed border-border hover:border-fg-muted px-3 py-2">
                <div className="text-[13px] font-medium">{guestName(guests.get(r.guestId))}</div>
                <div className="text-xs text-fg-muted">{state.roomTypes.find((t) => t.id === r.roomTypeId)?.code} · {fmtDate(r.checkIn)} · {nights(r)}n</div>
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-auto scroll-thin max-h-[calc(100vh-240px)]">
          <div style={{ width: LABEL + CELL * n }} className="relative">
            {/* Header */}
            <div className="flex sticky top-0 z-20 bg-card border-b border-border">
              <div style={{ width: LABEL }} className="shrink-0 sticky left-0 z-10 bg-card border-r border-border px-3 py-2 text-xs text-fg-muted flex items-end">Room</div>
              {dates.map((d) => (
                <div key={d} style={{ width: CELL }} className={cn("shrink-0 px-2 py-1.5 border-r border-border text-center", d === today && "bg-accent/10", isWeekend(d) && d !== today && "bg-subtle")}>
                  <div className={cn("text-2xs uppercase", d === today ? "text-info font-semibold" : "text-fg-muted")}>{weekday(d)}</div>
                  <div className={cn("text-sm tnum", d === today && "font-semibold text-info")}>{fmtDate(d, { day: "numeric" })}</div>
                </div>
              ))}
            </div>

            {types.map((t) => {
              const rooms = state.rooms.filter((r) => r.typeId === t.id);
              return (
                <div key={t.id}>
                  {/* Type header with availability per night */}
                  <div className="flex bg-subtle border-b border-border">
                    <div style={{ width: LABEL }} className="shrink-0 sticky left-0 z-10 bg-subtle border-r border-border px-3 py-1.5">
                      <div className="text-xs font-semibold truncate">{t.name}</div>
                    </div>
                    {dates.map((d) => {
                      const a = availabilityFor(state, t.id, d);
                      return (
                        <div key={d} style={{ width: CELL }} className={cn("shrink-0 border-r border-border text-center text-2xs py-1.5 tnum", a <= 0 ? "text-bad font-semibold" : a <= 1 ? "text-warn font-medium" : "text-fg-muted")} title={`${a} available`}>
                          {a <= 0 ? (a < 0 ? `Over ${-a}` : "Full") : `${a} left`}
                        </div>
                      );
                    })}
                  </div>

                  {rooms.map((room) => {
                    const list = byRoom.get(room.id) ?? [];
                    return (
                      <div key={room.id} className="flex border-b border-border relative h-11 group/row">
                        <div style={{ width: LABEL }} className="shrink-0 sticky left-0 z-10 bg-card border-r border-border px-3 flex items-center gap-2">
                          <span className="text-sm font-medium tnum">{room.number}</span>
                          <span
                            className={cn("h-1.5 w-1.5 rounded-full", room.hkStatus === "dirty" ? "bg-warn-bg" : room.hkStatus === "out_of_order" ? "bg-bad-bg" : "bg-good-bg")}
                            title={room.hkStatus.replace(/_/g, " ")}
                          />
                          <span className="text-2xs text-fg-muted">{room.hkStatus === "out_of_order" ? "OOO" : room.hkStatus === "dirty" ? "Dirty" : ""}</span>
                        </div>
                        {dates.map((d) => (
                          <button
                            key={d}
                            style={{ width: CELL }}
                            onClick={() => newReservation({ checkIn: d, checkOut: addDays(d, 1), roomTypeId: t.id, roomId: room.id })}
                            className={cn("shrink-0 border-r border-border hover:bg-accent/5", d === today && "bg-accent/5", isWeekend(d) && d !== today && "bg-subtle/60", room.hkStatus === "out_of_order" && d >= today && d < addDays(today, 3) && "bg-[repeating-linear-gradient(135deg,transparent,transparent_5px,rgb(var(--bad-bg)/0.12)_5px,rgb(var(--bad-bg)/0.12)_10px)]")}
                            aria-label={`Book room ${room.number} on ${d}`}
                            disabled={d < today}
                          />
                        ))}
                        {list.map((r) => {
                          const s = Math.max(0, diffDays(start, r.checkIn));
                          const e = Math.min(n, diffDays(start, r.checkOut));
                          const clippedLeft = r.checkIn < start;
                          const left = LABEL + s * CELL + (clippedLeft ? 0 : CELL / 2);
                          const width = (e - s) * CELL - (clippedLeft ? 0 : CELL / 2) + (r.checkOut <= end ? CELL / 2 : 0) - 3;
                          const g = guests.get(r.guestId);
                          return (
                            <button
                              key={r.id}
                              onClick={() => openReservation(r.id)}
                              style={{ left, width: Math.max(width, 24) }}
                              className={cn("absolute top-1.5 bottom-1.5 rounded-md px-2 text-left text-xs overflow-hidden whitespace-nowrap transition-colors z-[5]", barStyle[r.status])}
                              title={`${guestName(g)} · ${r.code} · ${fmtDate(r.checkIn)}–${fmtDate(r.checkOut)}`}
                            >
                              <span className="font-medium">{g?.lastName}</span>
                              <span className="text-fg-muted"> · {nights(r)}n</span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap gap-4 mt-3 text-xs text-fg-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded-sm bg-accent/20 border-l-[3px] border-accent" /> Confirmed</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded-sm bg-good-bg/25 border-l-[3px] border-good-bg" /> In house</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 rounded-sm bg-muted border-l-[3px] border-fg-muted/40" /> Checked out</span>
        <span>Bars start and end mid-cell: guests arrive in the afternoon and leave in the morning.</span>
      </div>
    </div>
  );
}
