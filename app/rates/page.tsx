"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Lock, RefreshCw, Sparkles, TrendingUp } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader, Td, Th } from "@/components/ui/misc";
import { addDays, fmtDate, isWeekend, range, timeAgo, todayISO, weekday } from "@/lib/dates";
import { availabilityFor, money, nightlyRate, suggestedRate } from "@/lib/hotel";
import { cn } from "@/lib/utils";

export default function RatesPage() {
  const { state, actions } = useHotel();
  const toast = useToast();
  const today = todayISO();
  const [start, setStart] = useState(today);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const dates = range(start, 14);
  const cur = state.settings.currency;

  const suggestions = state.roomTypes.flatMap((t) =>
    range(today, 21)
      .map((d) => ({ t, d, ...suggestedRate(state, t.id, d) }))
      .filter((s) => s.actionable && !state.stopSell[`${t.id}|${s.d}`]),
  );
  // Conservative: only count price rises, on at most two still-unsold rooms per night
  const upside = suggestions.reduce((sum, s) => {
    const remaining = Math.max(0, availabilityFor(state, s.t.id, s.d));
    return sum + (s.delta > 0 ? s.delta * Math.min(remaining, 2) : 0);
  }, 0);

  const applyAll = () => {
    suggestions.forEach((s) => actions.setRate(`${s.t.id}|${s.d}`, s.suggested));
    actions.logRates(`Applied ${suggestions.length} suggested rates and pushed to channels`);
    state.channels.filter((c) => c.connected).forEach((c) => actions.updateChannel(c.id, { lastSync: new Date().toISOString() }));
    toast(`${suggestions.length} rates updated and pushed to ${state.channels.filter((c) => c.connected).length} channels`);
  };

  const save = (key: string) => {
    const v = Number(draft);
    if (v > 0) {
      actions.setRate(key, v);
      actions.logRates(`Rate changed to ${v} for ${key.split("|")[1]}`);
    }
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Rates & channels" description="Set prices once. They're pushed to every connected channel, so you never oversell." />

      {state.settings.smartPricing && suggestions.length > 0 && (
        <Card className="px-5 py-4 flex flex-col md:flex-row md:items-center gap-4">
          <div className="h-9 w-9 rounded-lg bg-accent/10 text-info flex items-center justify-center shrink-0"><Sparkles size={17} /></div>
          <div className="flex-1">
            <div className="text-sm font-medium">{suggestions.length} pricing suggestions for the next 3 weeks</div>
            <div className="text-xs text-fg-muted mt-0.5">
              Based on how full each room type is. Raise prices on high-demand nights and lower them on slow nights.
              {upside > 0 && <> Estimated upside: <span className="text-good font-medium">+{money(upside, cur)}</span>.</>}
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={applyAll}><TrendingUp size={14} /> Apply all</Button>
        </Card>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title="Rate calendar"
          description="Click a rate to edit it. Dots mark nights where a suggestion is available. Lock a night to stop selling it on all channels."
          action={
            <div className="flex">
              <Button size="sm" className="rounded-r-none" onClick={() => setStart(addDays(start, -7))} disabled={start <= today} aria-label="Previous week"><ChevronLeft size={15} /></Button>
              <Button size="sm" className="rounded-none border-x-0" onClick={() => setStart(today)}>Today</Button>
              <Button size="sm" className="rounded-l-none" onClick={() => setStart(addDays(start, 7))} aria-label="Next week"><ChevronRight size={15} /></Button>
            </div>
          }
        />
        <div className="overflow-x-auto scroll-thin border-t border-border">
          <table className="w-full min-w-[1100px]">
            <thead>
              <tr className="border-b border-border">
                <th className="sticky left-0 bg-card z-10 px-4 py-2 text-left text-xs font-medium text-fg-muted w-44">Room type</th>
                {dates.map((d) => (
                  <th key={d} className={cn("px-1 py-2 text-center font-normal", isWeekend(d) && "bg-subtle")}>
                    <div className="text-2xs uppercase text-fg-muted">{weekday(d)}</div>
                    <div className="text-xs tnum">{fmtDate(d)}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.roomTypes.map((t) => (
                <tr key={t.id}>
                  <td className="sticky left-0 bg-card z-10 px-4 py-2">
                    <div className="text-sm font-medium">{t.name}</div>
                    <div className="text-xs text-fg-muted">Base {money(t.baseRate, cur)}</div>
                  </td>
                  {dates.map((d) => {
                    const key = `${t.id}|${d}`;
                    const rate = nightlyRate(state, t.id, d);
                    const avail = availabilityFor(state, t.id, d);
                    const sug = suggestedRate(state, t.id, d);
                    const closed = state.stopSell[key];
                    const overridden = state.rateOverrides[key] != null;
                    return (
                      <td key={d} className={cn("px-1 py-1.5 text-center align-top", isWeekend(d) && "bg-subtle", closed && "bg-bad-bg/5")}>
                        {editing === key ? (
                          <input
                            autoFocus
                            type="number"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            onBlur={() => save(key)}
                            onKeyDown={(e) => { if (e.key === "Enter") save(key); if (e.key === "Escape") setEditing(null); }}
                            className="w-16 h-7 rounded border border-accent bg-card text-center text-sm tnum focus:outline-none"
                          />
                        ) : (
                          <button
                            onClick={() => { setEditing(key); setDraft(String(rate)); }}
                            className={cn("relative w-16 h-7 rounded text-sm tnum hover:bg-muted", overridden && "font-semibold", closed && "line-through text-fg-muted")}
                            title={sug.actionable ? `Suggested ${money(sug.suggested, cur)} (${Math.round(sug.occ * 100)}% booked)` : `${Math.round(sug.occ * 100)}% booked`}
                          >
                            {rate}
                            {sug.actionable && !closed && <span className={cn("absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full", sug.delta > 0 ? "bg-good-bg" : "bg-warn-bg")} />}
                          </button>
                        )}
                        <div className="flex items-center justify-center gap-1 mt-0.5">
                          <span className={cn("text-2xs tnum", avail <= 0 ? "text-bad font-medium" : "text-fg-muted")}>{avail <= 0 ? "full" : `${avail} left`}</span>
                          <button onClick={() => actions.toggleStopSell(key)} aria-label={closed ? "Open for sale" : "Stop sell"} title={closed ? "Closed to sale. Click to reopen" : "Stop selling this night"} className={cn("p-0.5 rounded", closed ? "text-bad" : "text-fg-muted/40 hover:text-fg-muted")}>
                            <Lock size={10} />
                          </button>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="Distribution channels" description="Commission is deducted from every booking a channel sends you." action={
          <Button size="sm" onClick={() => { state.channels.filter((c) => c.connected).forEach((c) => actions.updateChannel(c.id, { lastSync: new Date().toISOString() })); toast("Rates and availability synced"); }}><RefreshCw size={14} /> Sync now</Button>
        } />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-y border-border bg-subtle">
              <tr><Th>Channel</Th><Th>Status</Th><Th className="text-right">Commission</Th><Th className="text-right">Bookings (90d)</Th><Th className="text-right">Commission paid (90d)</Th><Th>Last sync</Th><Th /></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.channels.map((c) => {
                const since = addDays(today, -90);
                const res = state.reservations.filter((r) => r.source === c.id && r.createdAt >= since && r.status !== "cancelled");
                const rev = res.reduce((s, r) => s + r.rate * Math.max(1, (new Date(r.checkOut).getTime() - new Date(r.checkIn).getTime()) / 86400000), 0);
                return (
                  <tr key={c.id}>
                    <Td className="font-medium">{c.name}</Td>
                    <Td>{c.connected ? <Badge tone="good" dot>Connected</Badge> : <Badge tone="outline" dot>Paused</Badge>}</Td>
                    <Td className="text-right tnum">{c.commission}%</Td>
                    <Td className="text-right tnum">{res.length}</Td>
                    <Td className={cn("text-right tnum", c.commission > 0 ? "text-bad" : "text-fg-muted")}>{c.commission > 0 ? money((rev * c.commission) / 100, cur) : "—"}</Td>
                    <Td className="text-fg-muted">{timeAgo(c.lastSync)}</Td>
                    <Td className="text-right">
                      {c.id !== "direct" && c.id !== "walk_in" && (
                        <Button size="xs" variant="ghost" onClick={() => { actions.updateChannel(c.id, { connected: !c.connected }); toast(`${c.name} ${c.connected ? "paused" : "reconnected"}`); }}>{c.connected ? "Pause" : "Connect"}</Button>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
