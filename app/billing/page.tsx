"use client";

import React, { useMemo } from "react";
import { Download, Receipt } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useUI } from "@/context/UIContext";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ResStatusBadge } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Segmented, StatTile, Td, Th } from "@/components/ui/misc";
import { BarList } from "@/components/charts/Charts";
import { addDays, diffDays, fmtDate, todayISO } from "@/lib/dates";
import { downloadCSV, folio, guestName, money } from "@/lib/hotel";
import { useQueryParam } from "@/lib/useQueryParam";
import type { PaymentMethod } from "@/types/hotel";

type View = "open" | "receivables" | "payments";
const METHOD: Record<PaymentMethod, string> = { card: "Card", cash: "Cash", transfer: "Bank transfer", ota_collect: "OTA collect" };

export default function BillingPage() {
  const { state } = useHotel();
  const { openReservation } = useUI();
  const [view, setView] = useQueryParam<View>("view", "open");
  const today = todayISO();
  const cur = state.settings.currency;
  const tax = state.settings.taxRate;

  const data = useMemo(() => {
    const withFolio = state.reservations.filter((r) => r.status !== "cancelled").map((r) => ({ r, f: folio(r, tax), g: state.guests.find((g) => g.id === r.guestId) }));
    const open = withFolio.filter((x) => x.r.status === "checked_in" && x.f.balance > 0.5).sort((a, b) => a.r.checkOut.localeCompare(b.r.checkOut));
    const receivables = withFolio.filter((x) => x.r.status === "checked_out" && x.f.balance > 0.5).sort((a, b) => a.r.checkOut.localeCompare(b.r.checkOut));
    const payments = withFolio
      .flatMap((x) => x.r.payments.map((p) => ({ ...x, p })))
      .filter((x) => x.p.date >= addDays(today, -30))
      .sort((a, b) => b.p.date.localeCompare(a.p.date));
    const collected7 = payments.filter((x) => x.p.date > addDays(today, -7)).reduce((s, x) => s + x.p.amount, 0);
    const byMethod = (Object.keys(METHOD) as PaymentMethod[]).map((m) => ({ label: METHOD[m], value: payments.filter((x) => x.p.method === m).reduce((s, x) => s + x.p.amount, 0) })).sort((a, b) => b.value - a.value);
    const aging = [
      { label: "0–7 days", value: 0 },
      { label: "8–30 days", value: 0 },
      { label: "Over 30 days", value: 0 },
    ];
    receivables.forEach((x) => {
      const age = diffDays(x.r.checkOut, today);
      aging[age <= 7 ? 0 : age <= 30 ? 1 : 2].value += x.f.balance;
    });
    return { open, receivables, payments, collected7, byMethod, aging };
  }, [state, tax, today]);

  const sum = (xs: { f: { balance: number } }[]) => xs.reduce((s, x) => s + x.f.balance, 0);
  const list = view === "open" ? data.open : view === "receivables" ? data.receivables : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing"
        description="Guest folios, balances and payments. Money still owed is listed first."
        actions={
          <Button size="sm" onClick={() => downloadCSV(`payments-${today}.csv`, data.payments.map((x) => ({ date: x.p.date, booking: x.r.code, guest: guestName(x.g), method: METHOD[x.p.method], reference: x.p.reference ?? "", amount: x.p.amount })))}>
            <Download size={14} /> Export payments
          </Button>
        }
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatTile label="In-house balances" value={money(sum(data.open), cur)} sub={`${data.open.length} open folios`} />
        <StatTile label="Owed by departed guests" value={money(sum(data.receivables), cur)} sub={`${data.receivables.length} folios`} />
        <StatTile label="Collected, last 7 days" value={money(data.collected7, cur)} />
        <StatTile label="Departing today, unpaid" value={data.open.filter((x) => x.r.checkOut <= today).length} sub="settle before check-out" />
      </div>

      <div className="grid xl:grid-cols-[1fr_320px] gap-6">
        <Card className="overflow-hidden">
          <div className="px-5 pt-4 pb-3">
            <Segmented
              value={view}
              onChange={setView}
              options={[
                { value: "open", label: "Open folios", count: data.open.length },
                { value: "receivables", label: "Receivables", count: data.receivables.length },
                { value: "payments", label: "Payments (30d)" },
              ]}
            />
          </div>
          {view !== "payments" ? (
            list.length === 0 ? (
              <EmptyState icon={Receipt} title="Nothing outstanding" description="Every folio in this view is settled." />
            ) : (
              <div className="overflow-x-auto border-t border-border">
                <table className="w-full">
                  <thead className="bg-subtle border-b border-border">
                    <tr><Th>Guest</Th><Th>{view === "open" ? "Departs" : "Departed"}</Th><Th>Status</Th><Th className="text-right">Total</Th><Th className="text-right">Paid</Th><Th className="text-right">Balance</Th></tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {list.map(({ r, f, g }) => (
                      <tr key={r.id} className="hover:bg-subtle cursor-pointer" onClick={() => openReservation(r.id)}>
                        <Td><div className="font-medium">{guestName(g)}</div><div className="text-xs text-fg-muted font-mono">{r.code}</div></Td>
                        <Td className="tnum">
                          {fmtDate(r.checkOut)}
                          {view === "receivables" && <div className="text-xs text-fg-muted">{diffDays(r.checkOut, today)} days ago</div>}
                          {view === "open" && r.checkOut <= today && <div className="text-xs text-bad">Today</div>}
                        </Td>
                        <Td><ResStatusBadge status={r.status} /></Td>
                        <Td className="text-right tnum">{money(f.total, cur, { cents: true })}</Td>
                        <Td className="text-right tnum text-fg-muted">{money(f.paid, cur, { cents: true })}</Td>
                        <Td className="text-right tnum font-semibold text-bad">{money(f.balance, cur, { cents: true })}</Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <div className="overflow-x-auto border-t border-border max-h-[560px] overflow-y-auto scroll-thin">
              <table className="w-full">
                <thead className="bg-subtle border-b border-border sticky top-0">
                  <tr><Th>Date</Th><Th>Guest</Th><Th>Method</Th><Th>Reference</Th><Th className="text-right">Amount</Th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.payments.slice(0, 150).map(({ r, g, p }) => (
                    <tr key={p.id} className="hover:bg-subtle cursor-pointer" onClick={() => openReservation(r.id)}>
                      <Td className="tnum">{fmtDate(p.date)}</Td>
                      <Td><div>{guestName(g)}</div><div className="text-xs text-fg-muted font-mono">{r.code}</div></Td>
                      <Td className="text-fg-muted">{METHOD[p.method]}</Td>
                      <Td className="text-fg-muted font-mono text-xs">{p.reference ?? "—"}</Td>
                      <Td className="text-right tnum font-medium">{money(p.amount, cur, { cents: true })}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Receivables by age" description="Older debt is harder to collect" />
            <div className="px-5 pb-5"><BarList items={data.aging} format={(v) => money(v, cur)} /></div>
          </Card>
          <Card>
            <CardHeader title="Payments by method" description="Last 30 days" />
            <div className="px-5 pb-5"><BarList items={data.byMethod} format={(v) => money(v, cur, { compact: true })} /></div>
          </Card>
        </div>
      </div>
    </div>
  );
}
