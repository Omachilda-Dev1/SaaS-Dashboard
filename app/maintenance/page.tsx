"use client";

import React, { useState } from "react";
import { Plus, Wrench } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useHotel } from "@/context/HotelContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Overlay";
import { Field, Input, Select } from "@/components/ui/Input";
import { Badge, PRIORITY, TICKET_STATUS } from "@/components/ui/Badge";
import { EmptyState, PageHeader, Segmented, StatTile } from "@/components/ui/misc";
import { diffDays, fmtDate, todayISO } from "@/lib/dates";
import type { TicketPriority, TicketStatus } from "@/types/hotel";

const schema = z.object({
  title: z.string().trim().min(4, "Describe the problem"),
  roomId: z.string(),
  area: z.string().min(1),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  assignedTo: z.string(),
  blocksRoom: z.boolean(),
});
type Values = z.infer<typeof schema>;

const AREAS = ["Plumbing", "Electrical", "HVAC", "Bathroom", "Furniture", "TV / Wi-Fi", "Door / Lock", "Lobby", "Kitchen", "Pool", "Other"];
const PRIO_ORDER: Record<TicketPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function MaintenancePage() {
  const { state, actions } = useHotel();
  const { user } = useAuth();
  const toast = useToast();
  const [view, setView] = useState<"active" | TicketStatus>("active");
  const [open, setOpen] = useState(false);
  const today = todayISO();
  const techs = state.staff.filter((s) => s.role === "maintenance");

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", roomId: "", area: "Plumbing", priority: "medium", assignedTo: techs[0]?.id ?? "", blocksRoom: false },
  });
  const roomChosen = !!watch("roomId");

  const tickets = state.tickets
    .filter((t) => (view === "active" ? t.status !== "resolved" : t.status === view))
    .sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority] || a.createdAt.localeCompare(b.createdAt));

  const active = state.tickets.filter((t) => t.status !== "resolved");
  const resolved = state.tickets.filter((t) => t.status === "resolved" && t.resolvedAt);
  const avgDays = resolved.length ? resolved.reduce((s, t) => s + diffDays(t.createdAt, t.resolvedAt!), 0) / resolved.length : 0;

  const onSubmit = (v: Values) => {
    actions.createTicket({ title: v.title, roomId: v.roomId || null, area: v.area, priority: v.priority, assignedTo: v.assignedTo || null, blocksRoom: !!v.roomId && v.blocksRoom });
    toast(v.blocksRoom && v.roomId ? "Issue reported, room taken out of order" : "Issue reported");
    reset();
    setOpen(false);
  };

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Report and track repairs. Rooms blocked by a repair can't be sold until it's resolved."
        actions={<Button size="sm" variant="primary" onClick={() => setOpen(true)}><Plus size={14} /> Report issue</Button>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatTile label="Open issues" value={active.length} />
        <StatTile label="Urgent / high" value={active.filter((t) => t.priority === "urgent" || t.priority === "high").length} />
        <StatTile label="Rooms out of order" value={state.rooms.filter((r) => r.hkStatus === "out_of_order").length} sub="lost inventory" />
        <StatTile label="Avg. time to fix" value={`${avgDays.toFixed(1)} days`} />
      </div>

      <Segmented
        className="mb-4"
        value={view}
        onChange={setView}
        options={[
          { value: "active", label: "Active", count: active.length },
          { value: "open", label: "Open" },
          { value: "in_progress", label: "In progress" },
          { value: "resolved", label: "Resolved" },
        ]}
      />

      <Card className="divide-y divide-border">
        {tickets.length === 0 && <EmptyState icon={Wrench} title="No issues here" />}
        {tickets.map((t) => {
          const room = state.rooms.find((r) => r.id === t.roomId);
          const tech = state.staff.find((s) => s.id === t.assignedTo);
          const age = diffDays(t.createdAt, today);
          return (
            <div key={t.id} className="flex flex-col md:flex-row md:items-center gap-3 px-5 py-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge tone={PRIORITY[t.priority].tone}>{PRIORITY[t.priority].label}</Badge>
                  <span className="text-sm font-medium">{t.title}</span>
                </div>
                <div className="text-xs text-fg-muted mt-1">
                  {room ? `Room ${room.number}` : t.area} · {t.area} · reported {age === 0 ? "today" : `${age}d ago`} ({fmtDate(t.createdAt)})
                  {t.blocksRoom && t.status !== "resolved" && <span className="text-bad"> · room blocked</span>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Select value={t.assignedTo ?? ""} onChange={(e) => actions.updateTicket(t, { assignedTo: e.target.value || null })} className="h-8 w-40 text-xs" aria-label="Assignee" disabled={t.status === "resolved"}>
                  <option value="">Unassigned</option>
                  {state.staff.filter((s) => s.role === "maintenance" || s.role === "manager").map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
                <Badge tone={TICKET_STATUS[t.status].tone} dot>{TICKET_STATUS[t.status].label}</Badge>
                {t.status === "open" && <Button size="xs" onClick={() => actions.updateTicket(t, { status: "in_progress", assignedTo: t.assignedTo ?? techs[0]?.id ?? null })}>Start</Button>}
                {t.status !== "resolved" && (
                  <Button size="xs" variant="primary" onClick={() => { actions.updateTicket(t, { status: "resolved", resolvedAt: today }); toast(t.blocksRoom ? `Resolved. Room ${room?.number} sent to housekeeping` : "Issue resolved"); }}>
                    Resolve
                  </Button>
                )}
                {t.status === "resolved" && tech && <span className="text-xs text-fg-muted">by {tech.name.split(" ")[0]}</span>}
              </div>
            </div>
          );
        })}
      </Card>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Report an issue"
        description={user?.role === "housekeeping" ? "Spotted something while cleaning? Log it here." : undefined}
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={handleSubmit(onSubmit)}>Report</Button></>}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          <Field label="What's wrong?" error={errors.title?.message}><Input {...register("title")} placeholder="e.g. Shower drain blocked" invalid={!!errors.title} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Room (optional)">
              <Select {...register("roomId")}>
                <option value="">Public area</option>
                {state.rooms.map((r) => <option key={r.id} value={r.id}>Room {r.number}</option>)}
              </Select>
            </Field>
            <Field label="Area"><Select {...register("area")}>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select></Field>
            <Field label="Priority">
              <Select {...register("priority")}>{(Object.keys(PRIORITY) as TicketPriority[]).map((p) => <option key={p} value={p}>{PRIORITY[p].label}</option>)}</Select>
            </Field>
            <Field label="Assign to">
              <Select {...register("assignedTo")}><option value="">Unassigned</option>{techs.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select>
            </Field>
          </div>
          {roomChosen && (
            <label className="flex items-start gap-2.5 text-sm rounded-lg border border-border p-3">
              <input type="checkbox" {...register("blocksRoom")} className="mt-0.5 h-4 w-4 accent-[rgb(var(--accent))]" />
              <span>
                <span className="font-medium">Take room out of order</span>
                <span className="block text-xs text-fg-muted">The room is removed from sale on every channel until this is resolved.</span>
              </span>
            </label>
          )}
          <button type="submit" className="hidden" />
        </form>
      </Modal>
    </div>
  );
}
