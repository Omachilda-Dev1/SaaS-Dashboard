"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, BedDouble, CalendarDays, CreditCard, LogIn, LogOut, Mail, Phone, Plus, Star, UserX, XCircle } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useToast } from "@/components/ui/Toast";
import { Drawer } from "@/components/ui/Overlay";
import { Button } from "@/components/ui/Button";
import { Badge, HKBadge, ResStatusBadge } from "@/components/ui/Badge";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { fmtDate, fmtDateLong, todayISO } from "@/lib/dates";
import { folio, freeRooms, guestName, guestStats, money, nights } from "@/lib/hotel";
import { SOURCE_LABEL } from "@/lib/seed";
import type { ChargeCategory, PaymentMethod } from "@/types/hotel";
import { cn } from "@/lib/utils";

const CHARGE_LABEL: Record<ChargeCategory, string> = { fnb: "Food & beverage", spa: "Spa", minibar: "Minibar", laundry: "Laundry", parking: "Parking", other: "Other" };
const METHOD_LABEL: Record<PaymentMethod, string> = { card: "Card", cash: "Cash", transfer: "Bank transfer", ota_collect: "Collected by OTA" };

export function ReservationDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { state, actions } = useHotel();
  const toast = useToast();
  const res = state.reservations.find((r) => r.id === id);
  const [panel, setPanel] = useState<"none" | "charge" | "payment">("none");
  const [chargeCat, setChargeCat] = useState<ChargeCategory>("fnb");
  const [chargeDesc, setChargeDesc] = useState("");
  const [chargeAmt, setChargeAmt] = useState("");
  const [payAmt, setPayAmt] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("card");
  const [confirmOut, setConfirmOut] = useState(false);

  const today = todayISO();
  const rooms = useMemo(() => (res ? freeRooms(state, res.roomTypeId, res.checkIn, res.checkOut, res.id) : []), [state, res]);

  if (!res) return <Drawer open={false} onClose={onClose} title="">{null}</Drawer>;

  const guest = state.guests.find((g) => g.id === res.guestId);
  const room = state.rooms.find((r) => r.id === res.roomId);
  const type = state.roomTypes.find((t) => t.id === res.roomTypeId)!;
  const f = folio(res, state.settings.taxRate);
  const cur = state.settings.currency;
  const gs = guest ? guestStats(state, guest.id) : null;
  const editable = res.status === "confirmed" || res.status === "checked_in";
  const canCheckIn = res.status === "confirmed" && res.checkIn <= today;
  const canCheckOut = res.status === "checked_in";

  const close = () => {
    setPanel("none");
    setConfirmOut(false);
    onClose();
  };

  const doCheckIn = () => {
    if (!res.roomId) return toast("Assign a room before checking in", "bad");
    actions.checkIn(res);
    toast(`${guestName(guest)} checked in to room ${room?.number}`);
  };

  const doCheckOut = () => {
    if (f.balance > 0.5 && !confirmOut) return setConfirmOut(true);
    actions.checkOut(res);
    setConfirmOut(false);
    toast(`${guestName(guest)} checked out — room ${room?.number ?? ""} sent to housekeeping`);
  };

  const postCharge = () => {
    const amount = Number(chargeAmt);
    if (!amount || amount <= 0) return toast("Enter an amount", "bad");
    actions.addCharge(res, { amount, category: chargeCat, description: chargeDesc || CHARGE_LABEL[chargeCat], date: today });
    setChargeAmt("");
    setChargeDesc("");
    setPanel("none");
    toast("Charge posted to folio");
  };

  const takePayment = () => {
    const amount = Number(payAmt);
    if (!amount || amount <= 0) return toast("Enter an amount", "bad");
    actions.addPayment(res, { amount, method: payMethod, date: today });
    setPayAmt("");
    setPanel("none");
    toast(`Payment of ${money(amount, cur, { cents: true })} recorded`);
  };

  return (
    <Drawer
      open={!!id}
      onClose={close}
      title={
        <span className="flex items-center gap-2">
          {guestName(guest)}
          {guest?.vip && <Badge tone="warn"><Star size={11} /> VIP</Badge>}
        </span>
      }
      description={
        <span className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs">{res.code}</span>
          <ResStatusBadge status={res.status} />
          <span className="text-xs">via {SOURCE_LABEL[res.source]}</span>
        </span>
      }
      footer={
        <>
          {res.status === "confirmed" && (
            <>
              <Button variant="ghost" size="sm" onClick={() => { actions.cancel(res); toast(`${res.code} cancelled`); }}><XCircle size={14} /> Cancel booking</Button>
              {res.checkIn <= today && <Button variant="ghost" size="sm" onClick={() => { actions.noShow(res); toast(`${res.code} marked no-show`); }}><UserX size={14} /> No-show</Button>}
            </>
          )}
          {canCheckIn && <Button variant="primary" onClick={doCheckIn}><LogIn size={15} /> Check in</Button>}
          {canCheckOut && (
            <Button variant={confirmOut ? "danger" : "primary"} onClick={doCheckOut}>
              <LogOut size={15} /> {confirmOut ? `Check out with ${money(f.balance, cur)} unpaid` : "Check out"}
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        {confirmOut && (
          <div className="flex gap-2.5 rounded-lg bg-warn-bg/15 text-warn px-3 py-2.5 text-sm">
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <div>
              This guest still owes <strong>{money(f.balance, cur, { cents: true })}</strong>. Take payment first, or click check out again to leave it on accounts receivable.
              <div className="mt-2"><Button size="xs" variant="secondary" onClick={() => { setPayAmt(f.balance.toFixed(2)); setPanel("payment"); setConfirmOut(false); }}>Take payment now</Button></div>
            </div>
          </div>
        )}

        {/* Stay */}
        <section className="grid grid-cols-2 gap-4 text-sm">
          <Info icon={CalendarDays} label="Arrival" value={fmtDateLong(res.checkIn)} sub={`from ${state.settings.checkInTime}`} />
          <Info icon={CalendarDays} label="Departure" value={fmtDateLong(res.checkOut)} sub={`${nights(res)} night${nights(res) > 1 ? "s" : ""} · by ${state.settings.checkOutTime}`} />
          <Info icon={BedDouble} label="Room type" value={type.name} sub={`${res.adults} adult${res.adults > 1 ? "s" : ""}${res.children ? `, ${res.children} child` : ""}`} />
          <div>
            <div className="text-xs text-fg-muted mb-1">Room</div>
            {editable ? (
              <Select
                value={res.roomId ?? ""}
                onChange={(e) => {
                  const nr = state.rooms.find((r) => r.id === e.target.value);
                  actions.updateReservation(res.id, { roomId: e.target.value || null }, nr ? `Assigned room ${nr.number} to ${res.code}` : `Unassigned room on ${res.code}`);
                }}
                className="h-8"
              >
                <option value="">Unassigned</option>
                {room && !rooms.some((r) => r.id === room.id) && <option value={room.id}>Room {room.number}</option>}
                {rooms.map((r) => <option key={r.id} value={r.id}>Room {r.number} · {r.hkStatus === "dirty" ? "dirty" : r.hkStatus}</option>)}
              </Select>
            ) : (
              <div className="font-medium">{room ? `Room ${room.number}` : "—"}</div>
            )}
            {room && res.status === "confirmed" && <div className="mt-1.5"><HKBadge status={room.hkStatus} /></div>}
          </div>
        </section>

        {/* Guest */}
        {guest && (
          <section className="rounded-lg border border-border p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Guest profile</h3>
              <span className="text-xs text-fg-muted">{gs?.stays ? `${gs.stays} stay${gs.stays > 1 ? "s" : ""} · ${money(gs.spend, cur, { compact: true })} lifetime` : "First stay"}</span>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              <span className="inline-flex items-center gap-1.5"><Phone size={13} className="text-fg-muted" />{guest.phone}</span>
              {guest.email && <span className="inline-flex items-center gap-1.5"><Mail size={13} className="text-fg-muted" />{guest.email}</span>}
            </div>
            {guest.preferences.length > 0 && (
              <div className="flex flex-wrap gap-1.5">{guest.preferences.map((p) => <Badge key={p} tone="outline">{p}</Badge>)}</div>
            )}
          </section>
        )}

        {/* Notes */}
        <Field label="Reservation notes">
          <Textarea defaultValue={res.notes} key={res.id} onBlur={(e) => e.target.value !== res.notes && actions.updateReservation(res.id, { notes: e.target.value })} placeholder="Visible to the whole team" />
        </Field>

        {/* Folio */}
        <section>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Folio</h3>
            {res.status !== "cancelled" && (
              <div className="flex gap-1.5">
                <Button size="xs" variant="secondary" onClick={() => setPanel(panel === "charge" ? "none" : "charge")}><Plus size={12} /> Charge</Button>
                <Button size="xs" variant="secondary" onClick={() => { setPayAmt(f.balance > 0 ? f.balance.toFixed(2) : ""); setPanel(panel === "payment" ? "none" : "payment"); }}><CreditCard size={12} /> Payment</Button>
              </div>
            )}
          </div>

          {panel === "charge" && (
            <div className="grid grid-cols-[1fr_1fr_100px_auto] gap-2 items-end mb-3 p-3 rounded-lg bg-subtle border border-border">
              <Field label="Category"><Select value={chargeCat} onChange={(e) => setChargeCat(e.target.value as ChargeCategory)} className="h-8">{Object.entries(CHARGE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
              <Field label="Description"><Input className="h-8" value={chargeDesc} onChange={(e) => setChargeDesc(e.target.value)} placeholder={CHARGE_LABEL[chargeCat]} /></Field>
              <Field label="Amount"><Input className="h-8" type="number" value={chargeAmt} onChange={(e) => setChargeAmt(e.target.value)} /></Field>
              <Button size="sm" variant="primary" onClick={postCharge}>Post</Button>
            </div>
          )}
          {panel === "payment" && (
            <div className="grid grid-cols-[1fr_120px_auto] gap-2 items-end mb-3 p-3 rounded-lg bg-subtle border border-border">
              <Field label="Method"><Select value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)} className="h-8">{Object.entries(METHOD_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
              <Field label="Amount"><Input className="h-8" type="number" value={payAmt} onChange={(e) => setPayAmt(e.target.value)} /></Field>
              <Button size="sm" variant="primary" onClick={takePayment}>Record</Button>
            </div>
          )}

          <div className="rounded-lg border border-border divide-y divide-border text-sm">
            <Line label={`Room · ${nights(res)} × ${money(res.rate, cur)}`} amount={money(f.room, cur, { cents: true })} />
            {res.charges.map((c) => (
              <Line key={c.id} label={c.description} sub={`${fmtDate(c.date)} · ${CHARGE_LABEL[c.category]}`} amount={money(c.amount, cur, { cents: true })} />
            ))}
            <Line label={`Tax (${state.settings.taxRate}%)`} amount={money(f.tax, cur, { cents: true })} muted />
            <Line label="Total" amount={money(f.total, cur, { cents: true })} strong />
            {res.payments.map((p) => (
              <Line key={p.id} label={`Payment · ${METHOD_LABEL[p.method]}`} sub={fmtDate(p.date) + (p.reference ? ` · ${p.reference}` : "")} amount={`−${money(p.amount, cur, { cents: true })}`} muted />
            ))}
            <div className={cn("flex justify-between px-3 py-2.5 font-semibold", f.balance > 0.5 ? "text-bad" : "text-good")}>
              <span>{f.balance > 0.5 ? "Balance due" : f.balance < -0.5 ? "Credit" : "Settled"}</span>
              <span className="tnum">{money(Math.abs(f.balance), cur, { cents: true })}</span>
            </div>
          </div>
        </section>
      </div>
    </Drawer>
  );
}

function Info({ icon: Icon, label, value, sub }: { icon: React.ElementType; label: string; value: string; sub?: string }) {
  return (
    <div>
      <div className="text-xs text-fg-muted mb-1 flex items-center gap-1"><Icon size={12} /> {label}</div>
      <div className="font-medium">{value}</div>
      {sub && <div className="text-xs text-fg-muted mt-0.5">{sub}</div>}
    </div>
  );
}

function Line({ label, sub, amount, muted, strong }: { label: string; sub?: string; amount: string; muted?: boolean; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3 px-3 py-2", muted && "text-fg-muted", strong && "font-medium bg-subtle")}>
      <div className="min-w-0">
        <div className="truncate">{label}</div>
        {sub && <div className="text-xs text-fg-muted">{sub}</div>}
      </div>
      <div className="tnum shrink-0">{amount}</div>
    </div>
  );
}
