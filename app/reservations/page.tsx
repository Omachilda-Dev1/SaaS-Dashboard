"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Search, SearchX } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge, ResStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Segmented, Td, Th } from "@/components/ui/misc";
import { addDays, fmtDate, todayISO } from "@/lib/dates";
import { downloadCSV, folio, guestName, money, nights } from "@/lib/hotel";
import { SOURCE_LABEL } from "@/lib/seed";
import { useQueryParam } from "@/lib/useQueryParam";
import type { Reservation } from "@/types/hotel";

type View = "upcoming" | "arrivals" | "inhouse" | "unassigned" | "past" | "cancelled" | "all";
const PAGE = 25;

export default function ReservationsPage() {
  const { state } = useHotel();
  const { openReservation, newReservation } = useUI();
  const [view, setView] = useQueryParam<View>("view", "upcoming");
  const [q, setQ] = useState("");
  const [source, setSource] = useState("all");
  const [page, setPage] = useState(1);
  const today = todayISO();
  const cur = state.settings.currency;

  const guests = useMemo(() => new Map(state.guests.map((g) => [g.id, g])), [state.guests]);
  const rooms = useMemo(() => new Map(state.rooms.map((r) => [r.id, r])), [state.rooms]);

  const views: Record<View, (r: Reservation) => boolean> = {
    upcoming: (r) => r.status === "confirmed" && r.checkIn >= today,
    arrivals: (r) => r.checkIn === today && (r.status === "confirmed" || r.status === "checked_in"),
    inhouse: (r) => r.status === "checked_in",
    unassigned: (r) => r.status === "confirmed" && !r.roomId,
    past: (r) => r.status === "checked_out" || r.status === "no_show",
    cancelled: (r) => r.status === "cancelled",
    all: () => true,
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = state.reservations.filter((r) => {
      if (!views[view](r)) return false;
      if (source !== "all" && r.source !== source) return false;
      if (!term) return true;
      const g = guests.get(r.guestId);
      const room = r.roomId ? rooms.get(r.roomId) : undefined;
      return `${r.code} ${guestName(g)} ${g?.email} ${g?.phone} ${room?.number ?? ""}`.toLowerCase().includes(term);
    });
    const desc = view === "past" || view === "cancelled" || view === "all";
    return list.sort((a, b) => (desc ? b.checkIn.localeCompare(a.checkIn) : a.checkIn.localeCompare(b.checkIn)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.reservations, view, source, q, guests, rooms, today]);

  const count = (v: View) => state.reservations.filter(views[v]).length;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);

  const exportCSV = () =>
    downloadCSV(
      `reservations-${view}-${today}.csv`,
      filtered.map((r) => {
        const g = guests.get(r.guestId);
        const f = folio(r, state.settings.taxRate);
        return {
          code: r.code,
          guest: guestName(g),
          phone: g?.phone ?? "",
          email: g?.email ?? "",
          room: r.roomId ? rooms.get(r.roomId)?.number ?? "" : "",
          room_type: state.roomTypes.find((t) => t.id === r.roomTypeId)?.name ?? "",
          check_in: r.checkIn,
          check_out: r.checkOut,
          nights: nights(r),
          status: r.status,
          channel: SOURCE_LABEL[r.source],
          rate: r.rate,
          total: f.total,
          paid: f.paid,
          balance: f.balance,
        };
      }),
    );

  return (
    <div>
      <PageHeader
        title="Reservations"
        description={`${count("upcoming")} upcoming · ${count("inhouse")} in house · next 7 days: ${state.reservations.filter((r) => r.status === "confirmed" && r.checkIn >= today && r.checkIn < addDays(today, 7)).length} arrivals`}
        actions={
          <>
            <Button size="sm" onClick={exportCSV}><Download size={14} /> Export CSV</Button>
            <Button size="sm" variant="primary" onClick={() => newReservation()}><Plus size={14} /> New booking</Button>
          </>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-4">
        <Segmented
          value={view}
          onChange={(v) => { setView(v); setPage(1); }}
          options={[
            { value: "upcoming", label: "Upcoming", count: count("upcoming") },
            { value: "arrivals", label: "Today", count: count("arrivals") },
            { value: "inhouse", label: "In house", count: count("inhouse") },
            { value: "unassigned", label: "Unassigned", count: count("unassigned") },
            { value: "past", label: "Past" },
            { value: "cancelled", label: "Cancelled" },
            { value: "all", label: "All" },
          ]}
        />
        <div className="flex gap-2 lg:ml-auto">
          <div className="relative flex-1 lg:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Name, code, phone, room" className="pl-8 h-8 text-[13px]" />
          </div>
          <Select value={source} onChange={(e) => { setSource(e.target.value); setPage(1); }} className="h-8 w-40 text-[13px]" aria-label="Channel">
            <option value="all">All channels</option>
            {Object.entries(SOURCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden">
        {shown.length === 0 ? (
          <EmptyState icon={SearchX} title="No reservations found" description="Try another view or clear the search." />
        ) : (
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full">
              <thead className="border-b border-border bg-subtle">
                <tr>
                  <Th>Guest</Th>
                  <Th>Stay</Th>
                  <Th>Room</Th>
                  <Th>Channel</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Total</Th>
                  <Th className="text-right">Balance</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {shown.map((r) => {
                  const g = guests.get(r.guestId);
                  const room = r.roomId ? rooms.get(r.roomId) : undefined;
                  const f = folio(r, state.settings.taxRate);
                  return (
                    <tr key={r.id} onClick={() => openReservation(r.id)} className="hover:bg-subtle cursor-pointer">
                      <Td>
                        <div className="font-medium flex items-center gap-2">{guestName(g)} {g?.vip && <Badge tone="warn">VIP</Badge>}</div>
                        <div className="text-xs text-fg-muted font-mono">{r.code}</div>
                      </Td>
                      <Td>
                        <div className="tnum">{fmtDate(r.checkIn)} → {fmtDate(r.checkOut)}</div>
                        <div className="text-xs text-fg-muted">{nights(r)} night{nights(r) > 1 ? "s" : ""} · {r.adults + r.children} guest{r.adults + r.children > 1 ? "s" : ""}</div>
                      </Td>
                      <Td>
                        {room ? <span className="tnum font-medium">{room.number}</span> : r.status === "confirmed" ? <Badge tone="warn">Unassigned</Badge> : <span className="text-fg-muted">—</span>}
                        <div className="text-xs text-fg-muted">{state.roomTypes.find((t) => t.id === r.roomTypeId)?.name}</div>
                      </Td>
                      <Td className="text-fg-muted">{SOURCE_LABEL[r.source]}</Td>
                      <Td><ResStatusBadge status={r.status} /></Td>
                      <Td className="text-right tnum">{money(f.total, cur)}</Td>
                      <Td className={f.balance > 0.5 && r.status !== "cancelled" ? "text-right tnum text-bad font-medium" : "text-right tnum text-fg-muted"}>
                        {r.status === "cancelled" ? "—" : f.balance > 0.5 ? money(f.balance, cur) : "Paid"}
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > PAGE && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border text-xs text-fg-muted">
            <span>{(page - 1) * PAGE + 1}–{Math.min(page * PAGE, filtered.length)} of {filtered.length}</span>
            <div className="flex gap-1.5">
              <Button size="xs" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
              <Button size="xs" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
