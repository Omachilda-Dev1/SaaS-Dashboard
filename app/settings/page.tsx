"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { RotateCcw } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/misc";
import { Modal } from "@/components/ui/Overlay";

const schema = z.object({
  propertyName: z.string().trim().min(2, "Enter the property name"),
  address: z.string().trim().min(4, "Enter an address"),
  currency: z.enum(["USD", "EUR", "GBP", "NGN", "KES", "ZAR"]),
  taxRate: z.number({ error: "Enter a rate" }).min(0).max(40),
  checkInTime: z.string().regex(/^\d{2}:\d{2}$/),
  checkOutTime: z.string().regex(/^\d{2}:\d{2}$/),
  smartPricing: z.boolean(),
});
type Values = z.infer<typeof schema>;

export default function SettingsPage() {
  const { state, actions } = useHotel();
  const toast = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: state.settings,
  });

  const onSubmit = (v: Values) => {
    actions.updateSettings(v);
    reset(v);
    toast("Settings saved");
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Property details used on folios, invoices and channel listings." />

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader title="Property" />
          <div className="px-5 pb-5 grid sm:grid-cols-2 gap-4">
            <Field label="Property name" error={errors.propertyName?.message}><Input {...register("propertyName")} invalid={!!errors.propertyName} /></Field>
            <Field label="Currency">
              <Select {...register("currency")}>
                <option value="USD">US Dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="GBP">British Pound (GBP)</option>
                <option value="NGN">Nigerian Naira (NGN)</option>
                <option value="KES">Kenyan Shilling (KES)</option>
                <option value="ZAR">South African Rand (ZAR)</option>
              </Select>
            </Field>
            <Field label="Address" error={errors.address?.message} className="sm:col-span-2"><Input {...register("address")} invalid={!!errors.address} /></Field>
            <Field label="Tax / VAT on stays (%)" error={errors.taxRate?.message}><Input type="number" step="0.1" {...register("taxRate", { valueAsNumber: true })} invalid={!!errors.taxRate} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Check-in from"><Input type="time" {...register("checkInTime")} /></Field>
              <Field label="Check-out by"><Input type="time" {...register("checkOutTime")} /></Field>
            </div>
            <label className="sm:col-span-2 flex items-start gap-3 rounded-lg border border-border p-3.5 cursor-pointer">
              <input type="checkbox" {...register("smartPricing")} className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" />
              <span>
                <span className="text-sm font-medium">Smart pricing suggestions</span>
                <span className="block text-xs text-fg-muted mt-0.5">Suggest higher rates on nights filling up and lower rates on slow nights. Nothing changes until you apply it.</span>
              </span>
            </label>
          </div>
          <div className="px-5 py-3 border-t border-border bg-subtle rounded-b-xl flex justify-end gap-2">
            <Button variant="ghost" disabled={!isDirty} onClick={() => reset(state.settings)}>Discard</Button>
            <Button type="submit" variant="primary" disabled={!isDirty}>Save changes</Button>
          </div>
        </Card>
      </form>

      <Card>
        <CardHeader title="Demo data" description="Everything is saved in this browser. Reset to start over with a fresh demo hotel." action={
          <Button variant="danger" size="sm" onClick={() => setConfirmReset(true)}><RotateCcw size={14} /> Reset demo</Button>
        } />
      </Card>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset demo data?" description="All bookings, payments and changes you've made will be replaced."
        footer={<><Button variant="ghost" onClick={() => setConfirmReset(false)}>Cancel</Button><Button variant="danger" onClick={() => { actions.resetDemo(); setConfirmReset(false); toast("Demo data reset"); }}>Reset</Button></>}>
        {null}
      </Modal>
    </div>
  );
}
