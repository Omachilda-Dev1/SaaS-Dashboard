"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, UserPlus, Users, X } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useToast } from "@/components/ui/Toast";
import { Modal } from "@/components/ui/Overlay";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { addDays, diffDays, todayISO } from "@/lib/dates";
import { availabilityForStay, freeRooms, guestName, money, stayRateTotal } from "@/lib/hotel";
import { SOURCE_LABEL } from "@/lib/seed";
import type { Guest, Source } from "@/types/hotel";
import { cn } from "@/lib/utils";

export interface ReservationPrefill {
  checkIn?: string;
  checkOut?: string;
  roomTypeId?: string;
  roomId?: string;
  guestId?: string;
}

const schema = z
  .object({
    firstName: z.string().trim().min(1, "Required"),
    lastName: z.string().trim().min(1, "Required"),
    email: z.union([z.literal(""), z.string().trim().email("Enter a valid email")]),
    phone: z.string().trim().min(6, "Enter a phone number"),
    checkIn: z.string().min(1, "Required"),
    checkOut: z.string().min(1, "Required"),
    roomTypeId: z.string().min(1, "Choose a room type"),
    roomId: z.string(),
    adults: z.number({ error: "Required" }).int().min(1, "At least 1").max(6),
    children: z.number({ error: "Required" }).int().min(0).max(4),
    source: z.enum(["direct", "booking", "expedia", "airbnb", "corporate", "walk_in"]),
    rate: z.number({ error: "Enter a rate" }).positive("Rate must be above 0"),
    deposit: z.number({ error: "Enter an amount" }).min(0),
    notes: z.string(),
  })
  .refine((v) => v.checkOut > v.checkIn, { path: ["checkOut"], message: "Must be after check-in" });

type FormValues = z.infer<typeof schema>;

export function NewReservationModal({ open, onClose, prefill, onCreated }: { open: boolean; onClose: () => void; prefill?: ReservationPrefill; onCreated?: (id: string) => void }) {
  const { state, actions } = useHotel();
  const toast = useToast();
  const [guest, setGuest] = useState<Guest | null>(null);
  const [guestQuery, setGuestQuery] = useState("");
  const [rateTouched, setRateTouched] = useState(false);

  const today = todayISO();
  const defaults = (): FormValues => ({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    checkIn: prefill?.checkIn ?? today,
    checkOut: prefill?.checkOut ?? addDays(prefill?.checkIn ?? today, 2),
    roomTypeId: prefill?.roomTypeId ?? state.roomTypes[0].id,
    roomId: prefill?.roomId ?? "",
    adults: 2,
    children: 0,
    source: "direct",
    rate: 0,
    deposit: 0,
    notes: "",
  });

  const { register, handleSubmit, watch, setValue, reset, setError, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaults(),
  });

  useEffect(() => {
    if (!open) return;
    reset(defaults());
    const g = prefill?.guestId ? state.guests.find((x) => x.id === prefill.guestId) ?? null : null;
    setGuest(g);
    if (g) selectGuest(g);
    setGuestQuery("");
    setRateTouched(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const [checkIn, checkOut, roomTypeId, roomId, adults, children, rate, source] = watch(["checkIn", "checkOut", "roomTypeId", "roomId", "adults", "children", "rate", "source"]);
  const n = checkIn && checkOut ? diffDays(checkIn, checkOut) : 0;
  const validDates = n > 0;
  const roomType = state.roomTypes.find((t) => t.id === roomTypeId);
  const avail = validDates ? availabilityForStay(state, roomTypeId, checkIn, checkOut) : 0;
  const rooms = useMemo(() => (validDates ? freeRooms(state, roomTypeId, checkIn, checkOut) : []), [state, roomTypeId, checkIn, checkOut, validDates]);
  const stopSold = validDates && Array.from({ length: n }, (_, i) => addDays(checkIn, i)).some((d) => state.stopSell[`${roomTypeId}|${d}`]);
  const suggestedAvg = validDates ? Math.round(stayRateTotal(state, roomTypeId, checkIn, checkOut) / n) : 0;

  // Keep the rate in step with the rate calendar until the user overrides it
  useEffect(() => {
    if (open && !rateTouched && suggestedAvg) setValue("rate", suggestedAvg);
  }, [open, suggestedAvg, rateTouched, setValue]);

  // Drop a room selection that no longer fits the dates/type
  useEffect(() => {
    if (roomId && !rooms.some((r) => r.id === roomId)) setValue("roomId", "");
  }, [rooms, roomId, setValue]);

  const subtotal = (Number(rate) || 0) * Math.max(0, n);
  const total = subtotal * (1 + state.settings.taxRate / 100);
  const cur = state.settings.currency;
  const channel = state.channels.find((c) => c.id === source);
  const commission = channel ? (subtotal * channel.commission) / 100 : 0;

  const matches = guestQuery.trim().length > 1
    ? state.guests.filter((g) => `${g.firstName} ${g.lastName} ${g.email} ${g.phone}`.toLowerCase().includes(guestQuery.toLowerCase())).slice(0, 5)
    : [];

  function selectGuest(g: Guest) {
    setGuest(g);
    setValue("firstName", g.firstName);
    setValue("lastName", g.lastName);
    setValue("email", g.email);
    setValue("phone", g.phone);
    setGuestQuery("");
  }

  function clearGuest() {
    setGuest(null);
    (["firstName", "lastName", "email", "phone"] as const).forEach((k) => setValue(k, ""));
  }

  const onSubmit = (v: FormValues) => {
    if (avail <= 0) return setError("roomTypeId", { message: "No rooms of this type left for these dates" });
    if (stopSold) return setError("roomTypeId", { message: "This room type is closed to sale on one or more nights" });
    if (roomType && v.adults + v.children > roomType.capacity + 1)
      return setError("adults", { message: `${roomType.name} sleeps up to ${roomType.capacity}` });

    const res = actions.createReservation(
      {
        guestId: guest?.id ?? "",
        roomTypeId: v.roomTypeId,
        roomId: v.roomId || null,
        checkIn: v.checkIn,
        checkOut: v.checkOut,
        adults: v.adults,
        children: v.children,
        status: "confirmed",
        source: v.source as Source,
        rate: v.rate,
        notes: v.notes,
      },
      guest ? undefined : { firstName: v.firstName, lastName: v.lastName, email: v.email, phone: v.phone, country: "", vip: false, preferences: [], notes: "" },
    );
    if (v.deposit > 0) actions.addPayment(res, { amount: v.deposit, date: today, method: "card", reference: "Deposit" });
    toast(`Reservation ${res.code} created`);
    onCreated?.(res.id);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New reservation"
      description="Availability and pricing update as you type."
      className="max-w-3xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={handleSubmit(onSubmit)} disabled={!validDates}>Create reservation</Button>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="grid md:grid-cols-[1fr_260px] gap-6">
        <div className="space-y-5">
          {/* Guest */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Guest</h3>
              {guest && (
                <button type="button" onClick={clearGuest} className="text-xs text-fg-muted hover:text-fg inline-flex items-center gap-1">
                  <X size={12} /> Clear
                </button>
              )}
            </div>
            {guest ? (
              <div className="flex items-center gap-3 rounded-lg border border-border bg-subtle px-3 py-2.5">
                <Users size={16} className="text-fg-muted" />
                <div className="text-sm">
                  <div className="font-medium">{guestName(guest)} {guest.vip && <Badge tone="warn" className="ml-1">VIP</Badge>}</div>
                  <div className="text-xs text-fg-muted">{guest.email} · {guest.phone}</div>
                </div>
                <span className="ml-auto text-xs text-fg-muted">Returning guest</span>
              </div>
            ) : (
              <>
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
                  <Input value={guestQuery} onChange={(e) => setGuestQuery(e.target.value)} placeholder="Find a returning guest by name, email or phone" className="pl-8" />
                  {matches.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-card shadow-pop py-1">
                      {matches.map((g) => (
                        <button type="button" key={g.id} onClick={() => selectGuest(g)} className="w-full text-left px-3 py-2 hover:bg-muted text-sm flex justify-between gap-2">
                          <span>{guestName(g)}</span>
                          <span className="text-xs text-fg-muted truncate">{g.email}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-fg-muted"><UserPlus size={12} /> Or enter a new guest</div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="First name" error={errors.firstName?.message}><Input {...register("firstName")} invalid={!!errors.firstName} /></Field>
                  <Field label="Last name" error={errors.lastName?.message}><Input {...register("lastName")} invalid={!!errors.lastName} /></Field>
                  <Field label="Phone" error={errors.phone?.message}><Input {...register("phone")} invalid={!!errors.phone} placeholder="+234 …" /></Field>
                  <Field label="Email (optional)" error={errors.email?.message}><Input {...register("email")} invalid={!!errors.email} type="email" /></Field>
                </div>
              </>
            )}
          </section>

          {/* Stay */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Stay</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Field label="Check-in" error={errors.checkIn?.message}><Input type="date" {...register("checkIn")} /></Field>
              <Field label="Check-out" error={errors.checkOut?.message}><Input type="date" {...register("checkOut")} min={checkIn} invalid={!!errors.checkOut} /></Field>
              <Field label="Adults" error={errors.adults?.message}><Input type="number" min={1} {...register("adults", { valueAsNumber: true })} /></Field>
              <Field label="Children" error={errors.children?.message}><Input type="number" min={0} {...register("children", { valueAsNumber: true })} /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Room type" error={errors.roomTypeId?.message}>
                <Select {...register("roomTypeId")} invalid={!!errors.roomTypeId}>
                  {state.roomTypes.map((t) => (
                    <option key={t.id} value={t.id}>{t.name} · sleeps {t.capacity}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Room" hint={rooms.length ? `${rooms.length} free for the whole stay` : validDates ? "No physical room free — book unassigned" : undefined}>
                <Select {...register("roomId")}>
                  <option value="">Assign later</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>Room {r.number} · floor {r.floor}{r.hkStatus === "dirty" ? " (dirty)" : ""}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Channel">
                <Select {...register("source")}>
                  {Object.entries(SOURCE_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </Select>
              </Field>
              <Field label={`Nightly rate (${cur})`} error={errors.rate?.message} hint={rateTouched && suggestedAvg ? `Rate calendar: ${money(suggestedAvg, cur)}` : undefined}>
                <Input type="number" step="1" {...register("rate", { valueAsNumber: true, onChange: () => setRateTouched(true) })} invalid={!!errors.rate} />
              </Field>
              <Field label={`Deposit taken (${cur})`} error={errors.deposit?.message}><Input type="number" step="1" min={0} {...register("deposit", { valueAsNumber: true })} /></Field>
            </div>
            <Field label="Notes for the team"><Textarea {...register("notes")} placeholder="Late arrival, celebration, special requests…" /></Field>
          </section>
        </div>

        {/* Summary */}
        <aside className="md:border-l md:border-border md:pl-6 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-fg-muted">Summary</h3>
          <div className={cn("rounded-lg px-3 py-2.5 text-sm", avail > 0 && !stopSold ? "bg-good-bg/10 text-good" : "bg-bad-bg/10 text-bad")}>
            {!validDates ? "Pick valid dates" : stopSold ? "Closed to sale on selected nights" : avail > 0 ? `${avail} ${roomType?.name} left for these nights` : "Sold out for these nights"}
          </div>
          <dl className="text-sm space-y-2">
            <Row k="Nights" v={String(Math.max(0, n))} />
            <Row k="Guests" v={`${adults || 0} adult${adults === 1 ? "" : "s"}${children ? `, ${children} child` : ""}`} />
            <Row k="Room subtotal" v={money(subtotal, cur)} />
            <Row k={`Tax (${state.settings.taxRate}%)`} v={money(total - subtotal, cur, { cents: true })} />
            <div className="border-t border-border pt-2"><Row k="Total" v={money(total, cur, { cents: true })} strong /></div>
            {commission > 0 && <Row k={`${channel?.name} commission`} v={`−${money(commission, cur)}`} muted />}
          </dl>
          {commission > 0 && (
            <p className="text-xs text-fg-muted leading-relaxed">A direct booking at this rate would keep {money(commission, cur)} more. Offer the guest your direct rate next time.</p>
          )}
        </aside>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

function Row({ k, v, strong, muted }: { k: string; v: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-3", muted && "text-fg-muted")}>
      <dt className={strong ? "font-medium" : "text-fg-muted"}>{k}</dt>
      <dd className={cn("tnum", strong && "font-semibold")}>{v}</dd>
    </div>
  );
}
