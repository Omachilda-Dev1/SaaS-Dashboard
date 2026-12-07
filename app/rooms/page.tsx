"use client";

import React, { useMemo, useState } from "react";
import { BedDouble, Users, Wrench } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Overlay";
import { HKBadge, PRIORITY, Badge } from "@/components/ui/Badge";
import { PageHeader, Segmented, Td, Th } from "@/components/ui/misc";
import { addDays, fmtDate, todayISO } from "@/lib/dates";
import { guestName, money, nextArrivalForRoom, occupiesNight, pct } from "@/lib/hotel";
import { OCC_LABEL, roomContext, type RoomContext } from "@/lib/rooms";
import { cn } from "@/lib/utils";

const occTone: Record<string, string> = {
  arrival: "border-t-accent",
  turnover: "border-t-accent",
  departure: "border-t-warn-bg",
  stayover: "border-t-good-bg",
  vacant: "border-t-border",
  ooo: "border-t-bad-bg",
};

export default function RoomsPage() {
  const { state } = useHotel();
  const { user } = useAuth();
  const [tab, setTab] = useState<"map" | "types">("map");
  const [selected, setSelected] = useState<string | null>(null);
  const today = todayISO();
  const ctx = useMemo(() => state.rooms.map((r) => roomContext(state, r, today)), [state, today]);
  const floors = Array.from(new Set(state.rooms.map((r) => r.floor))).sort();
  const showMoney = user?.role !== "maintenance";

  const counts = ctx.reduce<Record<string, number>>((m, c) => ((m[c.occ] = (m[c.occ] ?? 0) + 1), m), {});

  return (
    <div>
      <PageHeader
        title="Rooms"
        description={`${state.rooms.length} rooms across ${floors.length} floors · ${counts.stayover ?? 0} stayovers, ${(counts.arrival ?? 0) + (counts.turnover ?? 0)} arriving, ${counts.vacant ?? 0} vacant`}
        actions={showMoney && <Segmented value={tab} onChange={setTab} options={[{ value: "map", label: "Room map" }, { value: "types", label: "Room types" }]} />}
      />

      {tab === "map" ? (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-4 text-xs text-fg-muted">
            {(["stayover", "arrival", "departure", "vacant", "ooo"] as const).map((o) => (
              <span key={o} className="inline-flex items-center gap-1.5">
                <span className={cn("h-0.5 w-4 border-t-[3px]", occTone[o])} /> {OCC_LABEL[o]}
              </span>
            ))}
          </div>
          {floors.map((f) => (
            <section key={f}>
              <h2 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Floor {f}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 2xl:grid-cols-12 gap-2">
                {ctx.filter((c) => c.room.floor === f).map((c) => {
                  const g = c.occupant ?? c.arrival;
                  const guest = g && state.guests.find((x) => x.id === g.guestId);
                  return (
                    <button key={c.room.id} onClick={() => setSelected(c.room.id)} className={cn("text-left bg-card rounded-lg border border-border border-t-[3px] px-3 py-2.5 hover:shadow-pop transition-shadow", occTone[c.occ])}>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold tnum">{c.room.number}</span>
                        <span className="text-2xs text-fg-muted">{state.roomTypes.find((t) => t.id === c.room.typeId)?.code}</span>
                      </div>
                      <div className="text-xs text-fg-muted truncate mt-0.5">{guest ? guest.lastName : OCC_LABEL[c.occ]}</div>
                      <div className="mt-1.5"><HKBadge status={c.room.hkStatus} /></div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <RoomTypes />
      )}

      <RoomDrawer ctx={ctx.find((c) => c.room.id === selected)} onClose={() => setSelected(null)} />
    </div>
  );
}

function RoomTypes() {
  const { state } = useHotel();
  const today = todayISO();
  const cur = state.settings.currency;
  const rows = state.roomTypes.map((t) => {
    const rooms = state.rooms.filter((r) => r.typeId === t.id).length;
    let sold = 0;
    let rev = 0;
    for (let i = 1; i <= 30; i++) {
      const d = addDays(today, -i);
      for (const r of state.reservations) if (r.roomTypeId === t.id && occupiesNight(r, d)) { sold++; rev += r.rate; }
    }
    return { t, rooms, occ: sold / (rooms * 30), adr: sold ? rev / sold : 0, revpar: rev / (rooms * 30) };
  });
  return (
    <Card className="overflow-x-auto">
      <table className="w-full">
        <thead className="border-b border-border bg-subtle">
          <tr><Th>Room type</Th><Th>Rooms</Th><Th>Sleeps</Th><Th>Bed</Th><Th className="text-right">Base rate</Th><Th className="text-right">Occupancy (30d)</Th><Th className="text-right">ADR (30d)</Th><Th className="text-right">RevPAR (30d)</Th></tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map(({ t, rooms, occ, adr, revpar }) => (
            <tr key={t.id}>
              <Td><div className="font-medium">{t.name}</div><div className="text-xs text-fg-muted">{t.code} · {t.sizeSqm} m²</div></Td>
              <Td className="tnum">{rooms}</Td>
              <Td className="tnum">{t.capacity}</Td>
              <Td className="text-fg-muted">{t.bed}</Td>
              <Td className="text-right tnum">{money(t.baseRate, cur)}</Td>
              <Td className="text-right tnum">{pct(occ)}</Td>
              <Td className="text-right tnum">{money(adr, cur)}</Td>
              <Td className="text-right tnum font-medium">{money(revpar, cur)}</Td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function RoomDrawer({ ctx, onClose }: { ctx?: RoomContext; onClose: () => void }) {
  const { state, actions } = useHotel();
  const { openReservation, newReservation } = useUI();
  const { user } = useAuth();
  const today = todayISO();
  if (!ctx) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const { room } = ctx;
  const type = state.roomTypes.find((t) => t.id === room.typeId)!;
  const next = nextArrivalForRoom(state, room.id, addDays(today, ctx.arrival ? 1 : 0));
  const tickets = state.tickets.filter((t) => t.roomId === room.id && t.status !== "resolved");
  const history = state.reservations.filter((r) => r.roomId === room.id && r.status === "checked_out").sort((a, b) => b.checkOut.localeCompare(a.checkOut)).slice(0, 5);
  const frontOffice = user && ["owner", "manager", "front_desk"].includes(user.role);
  const resRow = (label: string, r?: typeof ctx.occupant) =>
    r && (
      <button onClick={() => frontOffice && openReservation(r.id)} className="w-full text-left rounded-lg border border-border px-3 py-2.5 hover:bg-subtle">
        <div className="text-xs text-fg-muted">{label}</div>
        <div className="text-sm font-medium">{guestName(state.guests.find((g) => g.id === r.guestId))}</div>
        <div className="text-xs text-fg-muted">{fmtDate(r.checkIn)} → {fmtDate(r.checkOut)} · {r.code}</div>
      </button>
    );

  return (
    <Drawer open onClose={onClose} title={`Room ${room.number}`} description={`${type.name} · Floor ${room.floor} · ${type.bed} · sleeps ${type.capacity}`}
      footer={frontOffice && ctx.occ !== "ooo" && !ctx.occupant && (
        <Button variant="primary" onClick={() => { onClose(); newReservation({ checkIn: today, checkOut: addDays(today, 1), roomTypeId: room.typeId, roomId: room.id }); }}>Book this room tonight</Button>
      )}>
      <div className="space-y-5">
        <div className="flex items-center gap-2"><HKBadge status={room.hkStatus} /><Badge tone="outline">{OCC_LABEL[ctx.occ]}</Badge></div>
        <div className="space-y-2">
          {resRow("In house", ctx.occupant)}
          {resRow("Arriving today", ctx.arrival)}
          {resRow("Next arrival", next)}
          {!ctx.occupant && !ctx.arrival && !next && <p className="text-sm text-fg-muted flex items-center gap-2"><BedDouble size={15} /> No upcoming bookings for this room.</p>}
        </div>
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Housekeeping</h3>
          <div className="flex flex-wrap gap-2">
            {(["dirty", "clean", "inspected"] as const).map((s) => (
              <Button key={s} size="sm" variant={room.hkStatus === s ? "primary" : "secondary"} disabled={room.hkStatus === "out_of_order"} onClick={() => actions.setRoom(room.id, { hkStatus: s }, `Room ${room.number} marked ${s}`)}>
                {s[0].toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </section>
        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Open maintenance</h3>
          {tickets.length === 0 ? <p className="text-sm text-fg-muted">None</p> : tickets.map((t) => (
            <div key={t.id} className="flex items-center gap-2 text-sm py-1"><Wrench size={14} className="text-fg-muted" /> {t.title} <Badge tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Badge></div>
          ))}
        </section>
        {frontOffice && history.length > 0 && (
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Recent stays</h3>
            <ul className="text-sm divide-y divide-border">
              {history.map((r) => (
                <li key={r.id} className="py-2 flex justify-between"><span className="flex items-center gap-2"><Users size={13} className="text-fg-muted" />{guestName(state.guests.find((g) => g.id === r.guestId))}</span><span className="text-fg-muted tnum">{fmtDate(r.checkIn)} – {fmtDate(r.checkOut)}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Drawer>
  );
}
