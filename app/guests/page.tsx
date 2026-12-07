"use client";

import React, { useMemo, useState } from "react";
import { Download, Mail, Phone, Plus, Search, Star, UsersRound, X } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Overlay";
import { Input, Textarea, Field } from "@/components/ui/Input";
import { Badge, ResStatusBadge } from "@/components/ui/Badge";
import { Avatar, EmptyState, PageHeader, Segmented, StatTile, Td, Th } from "@/components/ui/misc";
import { fmtDate } from "@/lib/dates";
import { ACTIVE, downloadCSV, folio, guestName, guestStats, money, nights } from "@/lib/hotel";

type Seg = "all" | "vip" | "repeat" | "inhouse";

export default function GuestsPage() {
  const { state } = useHotel();
  const [q, setQ] = useState("");
  const [seg, setSeg] = useState<Seg>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [limit, setLimit] = useState(40);
  const cur = state.settings.currency;

  const rows = useMemo(() => {
    const inHouse = new Set(state.reservations.filter((r) => r.status === "checked_in").map((r) => r.guestId));
    return state.guests
      .map((g) => ({ g, ...guestStats(state, g.id), inHouse: inHouse.has(g.id) }))
      .filter((x) => x.stays > 0 || x.upcoming > 0);
  }, [state]);

  const filtered = rows
    .filter((x) => (seg === "vip" ? x.g.vip : seg === "repeat" ? x.stays > 1 : seg === "inhouse" ? x.inHouse : true))
    .filter((x) => !q.trim() || `${guestName(x.g)} ${x.g.email} ${x.g.phone} ${x.g.country}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.spend - a.spend);

  const repeatRate = rows.length ? rows.filter((r) => r.stays > 1).length / rows.length : 0;
  const avgSpend = rows.length ? rows.reduce((s, r) => s + r.spend, 0) / rows.filter((r) => r.stays).length : 0;

  return (
    <div>
      <PageHeader
        title="Guests"
        description="Every guest, their history and preferences, so the team can recognise returning guests."
        actions={
          <Button size="sm" onClick={() => downloadCSV("guests.csv", filtered.map((x) => ({ name: guestName(x.g), email: x.g.email, phone: x.g.phone, country: x.g.country, vip: x.g.vip ? "yes" : "no", stays: x.stays, lifetime_spend: Math.round(x.spend) })))}>
            <Download size={14} /> Export list
          </Button>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatTile label="Guests on file" value={rows.length.toLocaleString()} />
        <StatTile label="Repeat guest rate" value={`${Math.round(repeatRate * 100)}%`} sub="stayed 2+ times" />
        <StatTile label="Avg. lifetime spend" value={money(avgSpend || 0, cur)} />
        <StatTile label="VIPs" value={rows.filter((r) => r.g.vip).length} sub={`${rows.filter((r) => r.g.vip && r.inHouse).length} in house now`} />
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <Segmented value={seg} onChange={setSeg} options={[{ value: "all", label: "All" }, { value: "inhouse", label: "In house" }, { value: "repeat", label: "Repeat" }, { value: "vip", label: "VIP" }]} />
        <div className="relative sm:ml-auto sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, email, phone, country" className="pl-8 h-8 text-[13px]" />
        </div>
      </div>

      <Card className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState icon={UsersRound} title="No guests match" />
        ) : (
          <div className="overflow-x-auto scroll-thin">
            <table className="w-full">
              <thead className="border-b border-border bg-subtle">
                <tr><Th>Guest</Th><Th>Contact</Th><Th>Country</Th><Th className="text-right">Stays</Th><Th>Last stay</Th><Th className="text-right">Lifetime spend</Th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.slice(0, limit).map((x) => (
                  <tr key={x.g.id} className="hover:bg-subtle cursor-pointer" onClick={() => setSelected(x.g.id)}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Avatar name={guestName(x.g)} />
                        <div>
                          <div className="font-medium flex items-center gap-2">{guestName(x.g)} {x.g.vip && <Badge tone="warn">VIP</Badge>} {x.inHouse && <Badge tone="good">In house</Badge>}</div>
                          {x.g.preferences.length > 0 && <div className="text-xs text-fg-muted">{x.g.preferences.join(" · ")}</div>}
                        </div>
                      </div>
                    </Td>
                    <Td className="text-fg-muted"><div>{x.g.phone}</div><div className="text-xs">{x.g.email}</div></Td>
                    <Td className="text-fg-muted">{x.g.country || "—"}</Td>
                    <Td className="text-right tnum">{x.stays}{x.upcoming > 0 && <span className="text-xs text-fg-muted"> +{x.upcoming}</span>}</Td>
                    <Td className="text-fg-muted tnum">{x.last ? fmtDate(x.last.checkIn, { month: "short", day: "numeric", year: "numeric" }) : "—"}</Td>
                    <Td className="text-right tnum font-medium">{money(x.spend, cur)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > limit && (
          <div className="border-t border-border p-2 text-center"><Button size="sm" variant="ghost" onClick={() => setLimit(limit + 40)}>Show more ({filtered.length - limit} left)</Button></div>
        )}
      </Card>

      <GuestDrawer id={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function GuestDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { state, actions } = useHotel();
  const { openReservation, newReservation } = useUI();
  const [pref, setPref] = useState("");
  const g = state.guests.find((x) => x.id === id);
  if (!g) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;
  const cur = state.settings.currency;
  const stats = guestStats(state, g.id);
  const stays = state.reservations.filter((r) => r.guestId === g.id).sort((a, b) => b.checkIn.localeCompare(a.checkIn));
  const nightsTotal = stays.filter((r) => ACTIVE(r) && r.status !== "confirmed").reduce((s, r) => s + nights(r), 0);

  return (
    <Drawer
      open
      onClose={onClose}
      title={<span className="flex items-center gap-2">{guestName(g)} {g.vip && <Badge tone="warn"><Star size={11} /> VIP</Badge>}</span>}
      description={g.country || "Guest profile"}
      footer={
        <>
          <Button variant="secondary" onClick={() => actions.updateGuest(g.id, { vip: !g.vip })}><Star size={14} /> {g.vip ? "Remove VIP" : "Mark as VIP"}</Button>
          <Button variant="primary" onClick={() => { onClose(); newReservation({ guestId: g.id }); }}><Plus size={14} /> New booking</Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
          <a href={`tel:${g.phone}`} className="inline-flex items-center gap-1.5 hover:underline"><Phone size={13} className="text-fg-muted" />{g.phone}</a>
          {g.email && <a href={`mailto:${g.email}`} className="inline-flex items-center gap-1.5 hover:underline"><Mail size={13} className="text-fg-muted" />{g.email}</a>}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border border-border px-3 py-2.5"><div className="text-xs text-fg-muted">Stays</div><div className="text-lg font-semibold tnum">{stats.stays}</div></div>
          <div className="rounded-lg border border-border px-3 py-2.5"><div className="text-xs text-fg-muted">Nights</div><div className="text-lg font-semibold tnum">{nightsTotal}</div></div>
          <div className="rounded-lg border border-border px-3 py-2.5"><div className="text-xs text-fg-muted">Spend</div><div className="text-lg font-semibold tnum">{money(stats.spend, cur, { compact: true })}</div></div>
        </div>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Preferences</h3>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {g.preferences.map((p) => (
              <Badge key={p} tone="outline">
                {p}
                <button onClick={() => actions.updateGuest(g.id, { preferences: g.preferences.filter((x) => x !== p) })} aria-label={`Remove ${p}`} className="hover:text-fg"><X size={11} /></button>
              </Badge>
            ))}
            {g.preferences.length === 0 && <span className="text-sm text-fg-muted">None recorded yet</span>}
          </div>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (pref.trim()) { actions.updateGuest(g.id, { preferences: [...g.preferences, pref.trim()] }); setPref(""); } }}>
            <Input value={pref} onChange={(e) => setPref(e.target.value)} placeholder="e.g. Allergic to nuts, prefers high floor" className="h-8 text-[13px]" />
            <Button size="sm" type="submit">Add</Button>
          </form>
        </section>

        <Field label="Internal notes">
          <Textarea key={g.id} defaultValue={g.notes} onBlur={(e) => actions.updateGuest(g.id, { notes: e.target.value })} placeholder="Anything the team should know next time" />
        </Field>

        <section>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted mb-2">Stay history</h3>
          <ul className="rounded-lg border border-border divide-y divide-border">
            {stays.map((r) => (
              <li key={r.id}>
                <button className="w-full text-left px-3 py-2.5 hover:bg-subtle flex items-center justify-between gap-3" onClick={() => openReservation(r.id)}>
                  <div>
                    <div className="text-sm tnum">{fmtDate(r.checkIn, { month: "short", day: "numeric", year: "numeric" })} · {nights(r)}n</div>
                    <div className="text-xs text-fg-muted">{state.roomTypes.find((t) => t.id === r.roomTypeId)?.name} · {r.code}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm tnum text-fg-muted">{money(folio(r, state.settings.taxRate).total, cur)}</span>
                    <ResStatusBadge status={r.status} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Drawer>
  );
}
