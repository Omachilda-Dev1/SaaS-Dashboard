"use client";

import React, { useState } from "react";
import { Check, Minus, UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useHotel } from "@/context/HotelContext";
import { useToast } from "@/components/ui/Toast";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Overlay";
import { Field, Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Avatar, PageHeader, Td, Th } from "@/components/ui/misc";
import { ACCESS, MODULE_LABEL, ROLE_LABEL, type Module } from "@/lib/permissions";
import type { StaffRole } from "@/types/hotel";
import { cn } from "@/lib/utils";

const schema = z.object({
  name: z.string().trim().min(2, "Enter a name"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().min(6, "Enter a phone number"),
  role: z.enum(["owner", "manager", "front_desk", "housekeeping", "maintenance"]),
  shift: z.enum(["morning", "evening", "night"]),
});
type Values = z.infer<typeof schema>;

const ROLES = Object.keys(ROLE_LABEL) as StaffRole[];
const MODULES = Object.keys(MODULE_LABEL) as Module[];

export default function StaffPage() {
  const { state, actions } = useHotel();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", role: "front_desk", shift: "morning" },
  });

  const onSubmit = (v: Values) => {
    actions.upsertStaff({ ...v, id: actions.newId("s"), active: true });
    toast(`Invite sent to ${v.email}`);
    reset();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & access"
        description="Each person signs in with their own account and sees only what their role needs, so every action is traceable."
        actions={<Button size="sm" variant="primary" onClick={() => setOpen(true)}><UserPlus size={14} /> Invite staff</Button>}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-subtle border-b border-border">
              <tr><Th>Name</Th><Th>Role</Th><Th>Shift</Th><Th>Contact</Th><Th>Status</Th><Th /></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.staff.map((s) => (
                <tr key={s.id} className={cn(!s.active && "opacity-50")}>
                  <Td><div className="flex items-center gap-3"><Avatar name={s.name} /><span className="font-medium">{s.name}</span></div></Td>
                  <Td>
                    <Select value={s.role} onChange={(e) => actions.upsertStaff({ ...s, role: e.target.value as StaffRole })} className="h-8 w-44 text-[13px]" aria-label={`Role for ${s.name}`} disabled={s.role === "owner"}>
                      {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </Select>
                  </Td>
                  <Td className="capitalize text-fg-muted">{s.shift}</Td>
                  <Td className="text-fg-muted"><div>{s.email}</div><div className="text-xs">{s.phone}</div></Td>
                  <Td>{s.active ? <Badge tone="good" dot>Active</Badge> : <Badge tone="outline" dot>Deactivated</Badge>}</Td>
                  <Td className="text-right">
                    {s.role !== "owner" && (
                      <Button size="xs" variant="ghost" onClick={() => { actions.upsertStaff({ ...s, active: !s.active }); toast(s.active ? `${s.name} can no longer sign in` : `${s.name} reactivated`); }}>
                        {s.active ? "Deactivate" : "Reactivate"}
                      </Button>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader title="What each role can open" description="Housekeepers never see guest payments; only owners can change property settings." />
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full">
            <thead className="bg-subtle border-b border-border">
              <tr><Th>Module</Th>{ROLES.map((r) => <Th key={r} className="text-center">{ROLE_LABEL[r]}</Th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MODULES.map((m) => (
                <tr key={m}>
                  <Td className="font-medium">{MODULE_LABEL[m]}</Td>
                  {ROLES.map((r) => (
                    <Td key={r} className="text-center">
                      {ACCESS[r].includes(m) ? <Check size={15} className="inline text-good" aria-label="Allowed" /> : <Minus size={15} className="inline text-fg-muted/40" aria-label="No access" />}
                    </Td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Audit trail" description="Who did what, most recent first" />
        <ul className="divide-y divide-border border-t border-border max-h-[360px] overflow-y-auto scroll-thin">
          {state.activity.map((a) => (
            <li key={a.id} className="px-5 py-2.5 flex items-center gap-4 text-sm">
              <span className="text-xs text-fg-muted tnum w-36 shrink-0">{new Date(a.at).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
              <span className="font-medium w-36 shrink-0 truncate">{a.actor}</span>
              <span className="text-fg-muted">{a.text}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Invite a team member" description="They'll get an email to set a password."
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleSubmit(onSubmit)}>Send invite</Button></>}>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-3">
          <Field label="Full name" error={errors.name?.message} className="col-span-2"><Input {...register("name")} invalid={!!errors.name} /></Field>
          <Field label="Email" error={errors.email?.message}><Input type="email" {...register("email")} invalid={!!errors.email} /></Field>
          <Field label="Phone" error={errors.phone?.message}><Input {...register("phone")} invalid={!!errors.phone} /></Field>
          <Field label="Role"><Select {...register("role")}>{ROLES.filter((r) => r !== "owner").map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</Select></Field>
          <Field label="Shift"><Select {...register("shift")}><option value="morning">Morning</option><option value="evening">Evening</option><option value="night">Night</option></Select></Field>
          <button type="submit" className="hidden" />
        </form>
      </Modal>
    </div>
  );
}
