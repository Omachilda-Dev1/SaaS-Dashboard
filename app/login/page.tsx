"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CalendarRange, Receipt, Sparkles, Tags } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { Logo } from "@/components/layout/Sidebar";
import { ROLE_LABEL } from "@/lib/permissions";
import type { StaffRole } from "@/types/hotel";
import { cn } from "@/lib/utils";

const schema = z.object({
  email: z.string().trim().email("Enter a valid work email"),
  password: z.string().min(6, "At least 6 characters"),
});
type Values = z.infer<typeof schema>;

const DEMO: { role: StaffRole; name: string; email: string; blurb: string }[] = [
  { role: "owner", name: "Chioma Okafor", email: "chioma@marlowehotel.com", blurb: "Everything, including revenue and settings" },
  { role: "front_desk", name: "Ifeoma Nwosu", email: "ifeoma@marlowehotel.com", blurb: "Arrivals, bookings, payments" },
  { role: "housekeeping", name: "Blessing Eze", email: "blessing@marlowehotel.com", blurb: "Room board and maintenance only" },
];

const POINTS = [
  { icon: CalendarRange, title: "One view of the house", text: "Tape chart, arrivals and departures, with no double bookings." },
  { icon: Sparkles, title: "Rooms ready on time", text: "Housekeeping is ordered by who's arriving next." },
  { icon: Tags, title: "Price with demand", text: "Rate suggestions from your own occupancy, pushed to every channel." },
  { icon: Receipt, title: "Stop revenue leaks", text: "Unpaid folios are flagged before the guest walks out." },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [role, setRole] = useState<StaffRole>("owner");
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: DEMO[0].email, password: "demo1234" },
  });

  const onSubmit = (v: Values) => {
    setLoading(true);
    const demo = DEMO.find((d) => d.email === v.email);
    const name = demo?.name ?? v.email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    setTimeout(() => login({ name, email: v.email, role }), 450);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-6 sm:px-12 py-8">
        <Logo />
        <div className="flex-1 flex items-center">
          <div className="w-full max-w-sm mx-auto py-10">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in to your property</h1>
            <p className="text-sm text-fg-muted mt-1.5">Use a demo account below, or any email.</p>

            <div className="mt-6 space-y-2" role="radiogroup" aria-label="Demo account">
              {DEMO.map((d) => (
                <button
                  key={d.role}
                  type="button"
                  role="radio"
                  aria-checked={role === d.role}
                  onClick={() => { setRole(d.role); setValue("email", d.email); }}
                  className={cn(
                    "w-full text-left rounded-lg border px-3.5 py-2.5 transition-colors",
                    role === d.role ? "border-fg bg-card" : "border-border hover:bg-card",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{ROLE_LABEL[d.role]}</span>
                    <span className="text-xs text-fg-muted">{d.name}</span>
                  </div>
                  <div className="text-xs text-fg-muted mt-0.5">{d.blurb}</div>
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Field label="Work email" error={errors.email?.message}>
                <Input type="email" autoComplete="email" {...register("email")} invalid={!!errors.email} />
              </Field>
              <Field label="Password" error={errors.password?.message}>
                <Input type="password" autoComplete="current-password" {...register("password")} invalid={!!errors.password} />
              </Field>
              <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                {loading ? "Signing in…" : `Sign in as ${ROLE_LABEL[role]}`}
              </Button>
            </form>
          </div>
        </div>
        <p className="text-xs text-fg-muted">Demo data is stored in this browser only.</p>
      </div>

      <div className="hidden lg:flex flex-col justify-center bg-primary text-primary-fg px-16 py-12">
        <div className="max-w-md">
          <p className="text-sm opacity-60">Innflow for independent hotels</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight leading-tight">
            Run the front desk, housekeeping, rates and billing from one screen.
          </h2>
          <ul className="mt-10 space-y-6">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-4">
                <div className="h-9 w-9 rounded-lg bg-primary-fg/10 flex items-center justify-center shrink-0">
                  <p.icon size={17} />
                </div>
                <div>
                  <div className="font-medium">{p.title}</div>
                  <div className="text-sm opacity-60 mt-0.5">{p.text}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
