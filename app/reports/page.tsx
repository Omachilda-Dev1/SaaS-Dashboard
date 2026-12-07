"use client";

import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader, Segmented, StatTile } from "@/components/ui/misc";
import { BarList, ColumnChart, Legend, TrendChart } from "@/components/charts/Charts";
import { addDays, diffDays, fmtDate, todayISO } from "@/lib/dates";
import { ACTIVE, downloadCSV, money, nights, occupiesNight, periodStats, pct } from "@/lib/hotel";
import type { Source } from "@/types/hotel";

type Period = "30" | "60" | "90";

export default function ReportsPage() {
  const { state } = useHotel();
  const [period, setPeriod] = useState<Period>("30");
  const today = todayISO();
  const cur = state.settings.currency;
  const days = Number(period);

  const r = useMemo(() => {
    const from = addDays(today, -days);
    const period = periodStats(state, from, days);
    const prev = periodStats(state, addDays(from, -days), days);
    const stays = state.reservations.filter((x) => x.checkIn >= from && x.checkIn < today);
    const booked = state.reservations.filter((x) => x.createdAt >= from && x.createdAt < today);
    const cancelled = booked.filter((x) => x.status === "cancelled").length;
    const active = stays.filter(ACTIVE);
    const los = active.length ? active.reduce((s, x) => s + nights(x), 0) / active.length : 0;
    const lead = active.length ? active.reduce((s, x) => s + diffDays(x.createdAt, x.checkIn), 0) / active.length : 0;

    // Revenue attributed to nights inside the period
    const bySource = new Map<Source, number>();
    const byType = new Map<string, number>();
    for (const res of state.reservations) {
      if (!ACTIVE(res)) continue;
      let n = 0;
      for (let i = 0; i < days; i++) if (occupiesNight(res, addDays(from, i))) n++;
      if (!n) continue;
      bySource.set(res.source, (bySource.get(res.source) ?? 0) + n * res.rate);
      byType.set(res.roomTypeId, (byType.get(res.roomTypeId) ?? 0) + n * res.rate);
    }
    const channels = state.channels.map((c) => ({ label: c.name, value: bySource.get(c.id) ?? 0, commission: ((bySource.get(c.id) ?? 0) * c.commission) / 100 })).sort((a, b) => b.value - a.value);
    const commission = channels.reduce((s, c) => s + c.commission, 0);
    const direct = (bySource.get("direct") ?? 0) + (bySource.get("walk_in") ?? 0);

    const weekly: { week: string; revenue: number }[] = [];
    for (let i = 0; i < days; i += 7) {
      const w = period.days.slice(i, i + 7);
      weekly.push({ week: w[0].date, revenue: w.reduce((s, d) => s + d.revenue, 0) });
    }

    return {
      cur: period,
      prev,
      cancelRate: booked.length ? cancelled / booked.length : 0,
      los,
      lead,
      channels,
      commission,
      directShare: period.revenue ? direct / period.revenue : 0,
      types: state.roomTypes.map((t) => ({ label: t.name, value: byType.get(t.id) ?? 0 })).sort((a, b) => b.value - a.value),
      weekly,
      daily: period.days.map((d) => ({ date: d.date, occupancy: d.occupancy, adr: Math.round(d.adr), revpar: Math.round(d.revpar) })),
    };
  }, [state, days, today]);

  const delta = (a: number, b: number) => (b ? ((a - b) / b) * 100 : 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description={`${fmtDate(addDays(today, -days))} – ${fmtDate(addDays(today, -1))}, compared with the ${days} days before.`}
        actions={
          <>
            <Segmented value={period} onChange={setPeriod} options={[{ value: "30", label: "30 days" }, { value: "60", label: "60 days" }, { value: "90", label: "90 days" }]} />
            <Button size="sm" onClick={() => downloadCSV(`daily-report-${today}.csv`, r.cur.days.map((d) => ({ date: d.date, rooms_sold: d.roomsSold, occupancy: (d.occupancy * 100).toFixed(1), adr: d.adr.toFixed(2), revpar: d.revpar.toFixed(2), room_revenue: d.revenue })))}>
              <Download size={14} /> Export
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="Occupancy" value={pct(r.cur.occupancy, 1)} delta={{ value: delta(r.cur.occupancy, r.prev.occupancy) }} sub="vs prior period" />
        <StatTile label="ADR" value={money(r.cur.adr, cur)} delta={{ value: delta(r.cur.adr, r.prev.adr) }} sub="vs prior period" />
        <StatTile label="RevPAR" value={money(r.cur.revpar, cur)} delta={{ value: delta(r.cur.revpar, r.prev.revpar) }} sub="vs prior period" />
        <StatTile label="Room revenue" value={money(r.cur.revenue, cur, { compact: true })} delta={{ value: delta(r.cur.revenue, r.prev.revenue) }} sub="vs prior period" />
        <StatTile label="Avg. length of stay" value={`${r.los.toFixed(1)} nights`} />
        <StatTile label="Avg. booking lead time" value={`${Math.round(r.lead)} days`} />
        <StatTile label="Cancellation rate" value={pct(r.cancelRate, 1)} />
        <StatTile label="Direct revenue share" value={pct(r.directShare)} sub="no commission" />
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader title="Occupancy by night" />
          <div className="px-3 pb-4">
            <TrendChart data={r.daily} xKey="date" area series={[{ key: "occupancy", label: "Occupancy" }]} format={(v) => pct(v)} xFormat={(d) => fmtDate(d)} domain={[0, 1]} />
          </div>
        </Card>
        <Card>
          <CardHeader title="ADR and RevPAR" action={<Legend series={[{ key: "adr", label: "ADR" }, { key: "revpar", label: "RevPAR" }]} />} />
          <div className="px-3 pb-4">
            <TrendChart data={r.daily} xKey="date" series={[{ key: "adr", label: "ADR" }, { key: "revpar", label: "RevPAR" }]} format={(v) => money(v, cur)} xFormat={(d) => fmtDate(d)} />
          </div>
        </Card>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <Card>
          <CardHeader title="Room revenue by channel" description={`${money(r.commission, cur)} paid in commission this period`} />
          <div className="px-5 pb-5">
            <BarList items={r.channels.filter((c) => c.value > 0).map((c) => ({ label: c.label, value: c.value, sub: c.commission ? `−${money(c.commission, cur, { compact: true })}` : undefined }))} format={(v) => money(v, cur, { compact: true })} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Room revenue by room type" />
          <div className="px-5 pb-5"><BarList items={r.types} format={(v) => money(v, cur, { compact: true })} /></div>
        </Card>
        <Card>
          <CardHeader title="Weekly room revenue" description="Week starting" />
          <div className="px-3 pb-4">
            <ColumnChart data={r.weekly} xKey="week" series={[{ key: "revenue", label: "Revenue" }]} format={(v) => money(v, cur, { compact: true })} xFormat={(d) => fmtDate(d)} height={220} />
          </div>
        </Card>
      </div>
    </div>
  );
}
