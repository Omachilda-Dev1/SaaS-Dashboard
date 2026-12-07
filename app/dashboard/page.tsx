"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertOctagon, AlertTriangle, ArrowRight, Info, LogIn, LogOut, PartyPopper } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useAuth } from "@/context/AuthContext";
import { useUI } from "@/context/UIContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge, HKBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Progress, Segmented, StatTile } from "@/components/ui/misc";
import { Legend, TrendChart } from "@/components/charts/Charts";
import { addDays, fmtDate, startOfMonth, timeAgo, todayISO, diffDays } from "@/lib/dates";
import { buildAlerts, dayStats, folio, guestName, money, nights, periodStats, pct } from "@/lib/hotel";
import { cn } from "@/lib/utils";

type Tab = "arrivals" | "departures" | "inhouse";

export default function TodayPage() {
  const { state, actions } = useHotel();
  const { user } = useAuth();
  const { openReservation } = useUI();
  const toast = useToast();
  const [tab, setTab] = useState<Tab>("arrivals");
  const today = todayISO();
  const cur = state.settings.currency;

  const data = useMemo(() => {
    const tonight = dayStats(state, today);
    const lastWeek = dayStats(state, addDays(today, -7));
    const mtdDays = diffDays(startOfMonth(today), today) + 1;
    const mtd = periodStats(state, startOfMonth(today), mtdDays);
    const prevStart = addDays(startOfMonth(today), -30);
    const prev = periodStats(state, prevStart, mtdDays);
    const arrivals = state.reservations.filter((r) => r.checkIn === today && (r.status === "confirmed" || r.status === "checked_in"));
    const departures = state.reservations.filter((r) => r.checkOut === today && (r.status === "checked_in" || r.status === "checked_out"));
    const inHouse = state.reservations.filter((r) => r.status === "checked_in");
    const chart = Array.from({ length: 45 }, (_, i) => {
      const d = addDays(today, i - 21);
      const s = dayStats(state, d);
      return { date: d, actual: d <= today ? s.occupancy : null, otb: d >= today ? s.occupancy : null };
    });
    const hk = {
      dirty: state.rooms.filter((r) => r.hkStatus === "dirty").length,
      clean: state.rooms.filter((r) => r.hkStatus === "clean").length,
      inspected: state.rooms.filter((r) => r.hkStatus === "inspected").length,
      ooo: state.rooms.filter((r) => r.hkStatus === "out_of_order").length,
    };
    const outstanding = state.reservations.filter((r) => r.status === "checked_in" || r.status === "checked_out").reduce((s, r) => s + Math.max(0, folio(r, state.settings.taxRate).balance), 0);
    return { tonight, lastWeek, mtd, prev, arrivals, departures, inHouse, chart, hk, outstanding };
  }, [state, today]);

  const alerts = useMemo(() => buildAlerts(state, today), [state, today]);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.name.split(" ")[0] ?? "";

  const lists: Record<Tab, typeof data.arrivals> = { arrivals: data.arrivals, departures: data.departures, inhouse: data.inHouse };
  const arrivalsDone = data.arrivals.filter((r) => r.status === "checked_in").length;
  const departuresDone = data.departures.filter((r) => r.status === "checked_out").length;
  const delta = (a: number, b: number) => (b ? ((a - b) / b) * 100 : 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting}, ${firstName}`}
        description={`${data.arrivals.length - arrivalsDone} arrivals and ${data.departures.length - departuresDone} departures still to process today.`}
        actions={<Link href="/front-desk"><Button size="sm">Open front desk <ArrowRight size={14} /></Button></Link>}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <StatTile label="Occupancy tonight" value={pct(data.tonight.occupancy)} sub={`${data.tonight.roomsSold} of ${state.rooms.length} rooms`} />
        <StatTile label="ADR tonight" value={money(data.tonight.adr, cur)} delta={{ value: delta(data.tonight.adr, data.lastWeek.adr) }} sub="vs last week" />
        <StatTile label="RevPAR tonight" value={money(data.tonight.revpar, cur)} delta={{ value: delta(data.tonight.revpar, data.lastWeek.revpar) }} sub="vs last week" />
        <StatTile label="Room revenue MTD" value={money(data.mtd.revenue, cur, { compact: true })} delta={{ value: delta(data.mtd.revenue, data.prev.revenue) }} sub="vs prior period" />
        <StatTile label="Open balances" value={money(data.outstanding, cur, { compact: true })} sub={<Link href="/billing" className="hover:text-fg underline-offset-2 hover:underline">View billing</Link>} className="col-span-2 lg:col-span-1" />
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <Card>
          <CardHeader title="Needs attention" description="Issues that cost money or guest satisfaction if left alone." />
          <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-px bg-border border-t border-border rounded-b-xl overflow-hidden">
            {alerts.map((a) => {
              const Icon = a.level === "critical" ? AlertOctagon : a.level === "warning" ? AlertTriangle : Info;
              return (
                <li key={a.id} className="bg-card">
                  <Link href={a.href} className="flex gap-3 px-5 py-3.5 hover:bg-subtle h-full group">
                    <Icon size={16} className={cn("mt-0.5 shrink-0", a.level === "critical" ? "text-bad" : a.level === "warning" ? "text-warn" : "text-info")} />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium">{a.title}</div>
                      <div className="text-xs text-fg-muted mt-0.5">{a.detail}</div>
                    </div>
                    <ArrowRight size={14} className="text-fg-muted opacity-0 group-hover:opacity-100 transition-opacity mt-0.5" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Card>
      )}

      <div className="grid xl:grid-cols-3 gap-6">
        {/* Movements */}
        <Card className="xl:col-span-2 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
            <Segmented
              value={tab}
              onChange={setTab}
              options={[
                { value: "arrivals", label: "Arrivals", count: data.arrivals.length },
                { value: "departures", label: "Departures", count: data.departures.length },
                { value: "inhouse", label: "In house", count: data.inHouse.length },
              ]}
            />
            {tab === "arrivals" && <span className="text-xs text-fg-muted">{arrivalsDone}/{data.arrivals.length} checked in</span>}
            {tab === "departures" && <span className="text-xs text-fg-muted">{departuresDone}/{data.departures.length} checked out</span>}
          </div>
          {lists[tab].length === 0 ? (
            <EmptyState icon={PartyPopper} title="Nothing here" description="No guests in this list today." />
          ) : (
            <ul className="divide-y divide-border border-t border-border max-h-[420px] overflow-y-auto scroll-thin">
              {lists[tab].map((r) => {
                const g = state.guests.find((x) => x.id === r.guestId);
                const room = state.rooms.find((x) => x.id === r.roomId);
                const type = state.roomTypes.find((t) => t.id === r.roomTypeId);
                const f = folio(r, state.settings.taxRate);
                const done = (tab === "arrivals" && r.status === "checked_in") || (tab === "departures" && r.status === "checked_out");
                return (
                  <li key={r.id} className={cn("flex items-center gap-4 px-5 py-3 hover:bg-subtle cursor-pointer", done && "opacity-55")} onClick={() => openReservation(r.id)}>
                    <div className="w-14 shrink-0">
                      <div className="text-sm font-semibold tnum">{room ? room.number : "—"}</div>
                      <div className="text-2xs text-fg-muted">{type?.code}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate flex items-center gap-2">
                        {guestName(g)} {g?.vip && <Badge tone="warn">VIP</Badge>}
                      </div>
                      <div className="text-xs text-fg-muted truncate">
                        {nights(r)} night{nights(r) > 1 ? "s" : ""} · {fmtDate(r.checkIn)} → {fmtDate(r.checkOut)}
                        {r.notes && ` · ${r.notes}`}
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-2 shrink-0">
                      {tab === "arrivals" && !done && (room ? <HKBadge status={room.hkStatus} /> : <Badge tone="warn">No room</Badge>)}
                      {f.balance > 0.5 && <Badge tone={tab === "departures" ? "bad" : "neutral"}>{money(f.balance, cur)} due</Badge>}
                    </div>
                    <div className="shrink-0 w-[104px] flex justify-end" onClick={(e) => e.stopPropagation()}>
                      {tab === "arrivals" && !done && (
                        <Button
                          size="xs"
                          variant={room && room.hkStatus !== "dirty" ? "primary" : "secondary"}
                          onClick={() => {
                            if (!room) return openReservation(r.id);
                            actions.checkIn(r);
                            toast(`${guestName(g)} checked in to ${room.number}`);
                          }}
                        >
                          <LogIn size={13} /> {room ? "Check in" : "Assign"}
                        </Button>
                      )}
                      {tab === "departures" && !done && (
                        <Button size="xs" variant={f.balance > 0.5 ? "secondary" : "primary"} onClick={() => (f.balance > 0.5 ? openReservation(r.id) : (actions.checkOut(r), toast(`${guestName(g)} checked out`)))}>
                          <LogOut size={13} /> {f.balance > 0.5 ? "Settle" : "Check out"}
                        </Button>
                      )}
                      {done && <span className="text-xs text-fg-muted">Done</span>}
                      {tab === "inhouse" && <span className="text-xs text-fg-muted">Leaves {fmtDate(r.checkOut)}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Room status */}
        <Card>
          <CardHeader title="Rooms" description="Housekeeping status right now" action={<Link href="/housekeeping" className="text-xs text-fg-muted hover:text-fg">Board →</Link>} />
          <div className="px-5 pb-5 space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-fg-muted">Ready to sell</span>
                <span className="tnum font-medium">{data.hk.clean + data.hk.inspected} / {state.rooms.length}</span>
              </div>
              <Progress value={(data.hk.clean + data.hk.inspected) / state.rooms.length} />
            </div>
            <dl className="grid grid-cols-2 gap-2">
              {[
                { k: "Inspected", v: data.hk.inspected, s: "inspected" as const },
                { k: "Clean", v: data.hk.clean, s: "clean" as const },
                { k: "Dirty", v: data.hk.dirty, s: "dirty" as const },
                { k: "Out of order", v: data.hk.ooo, s: "out_of_order" as const },
              ].map((x) => (
                <div key={x.k} className="rounded-lg border border-border px-3 py-2.5">
                  <dt><HKBadge status={x.s} /></dt>
                  <dd className="text-xl font-semibold mt-1 tnum">{x.v}</dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-border pt-4">
              <div className="text-xs font-medium text-fg-muted mb-2">Recent activity</div>
              <ul className="space-y-2.5">
                {state.activity.slice(0, 5).map((a) => (
                  <li key={a.id} className="text-xs">
                    <div className="text-fg">{a.text}</div>
                    <div className="text-fg-muted">{a.actor} · {timeAgo(a.at)}</div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* Occupancy */}
      <Card>
        <CardHeader
          title="Occupancy"
          description="Last 3 weeks actual, next 3 weeks on the books"
          action={<Legend series={[{ key: "actual", label: "Actual" }, { key: "otb", label: "On the books", dashed: true }]} />}
        />
        <div className="px-3 pb-4">
          <TrendChart
            data={data.chart}
            xKey="date"
            area
            series={[{ key: "actual", label: "Actual" }, { key: "otb", label: "On the books", color: "rgb(var(--accent))", dashed: true }]}
            format={(v) => pct(v)}
            xFormat={(d) => fmtDate(d)}
            labelFormat={(d) => fmtDate(d, { weekday: "short", month: "short", day: "numeric" })}
            domain={[0, 1]}
            marker={{ x: today, label: "Today" }}
          />
        </div>
      </Card>
    </div>
  );
}
