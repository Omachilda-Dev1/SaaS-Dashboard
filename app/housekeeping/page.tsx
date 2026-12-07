"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCheck, Sparkles, Star, Wand2, Wrench } from "lucide-react";
import { useHotel } from "@/context/HotelContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { Badge, HKBadge } from "@/components/ui/Badge";
import { Avatar, EmptyState, PageHeader, Progress, Segmented } from "@/components/ui/misc";
import { todayISO } from "@/lib/dates";
import { guestName } from "@/lib/hotel";
import { OCC_LABEL, roomContext } from "@/lib/rooms";
import type { HKStatus } from "@/types/hotel";
import { cn } from "@/lib/utils";

type Filter = "todo" | "dirty" | "ready" | "all";

export default function HousekeepingPage() {
  const { state, actions } = useHotel();
  const { user } = useAuth();
  const toast = useToast();
  const today = todayISO();
  const housekeepers = state.staff.filter((s) => s.role === "housekeeping" && s.active);
  const me = state.staff.find((s) => s.name === user?.name && s.role === "housekeeping");
  const [filter, setFilter] = useState<Filter>("todo");
  const [who, setWho] = useState<string>("all");
  useEffect(() => { if (me) setWho(me.id); }, [me]);

  const ctx = useMemo(() => state.rooms.map((r) => roomContext(state, r, today)), [state, today]);
  const total = state.rooms.filter((r) => r.hkStatus !== "out_of_order").length;
  const ready = state.rooms.filter((r) => r.hkStatus === "clean" || r.hkStatus === "inspected").length;

  const list = ctx
    .filter((c) => {
      if (who !== "all" && (who === "none" ? c.room.assignedTo : c.room.assignedTo !== who)) return false;
      if (filter === "todo") return c.room.hkStatus === "dirty" || c.room.hkStatus === "clean";
      if (filter === "dirty") return c.room.hkStatus === "dirty";
      if (filter === "ready") return c.room.hkStatus === "inspected" || c.room.hkStatus === "clean";
      return true;
    })
    .sort((a, b) => {
      const s: Record<HKStatus, number> = { dirty: 0, clean: 1, inspected: 2, out_of_order: 3 };
      return s[a.room.hkStatus] - s[b.room.hkStatus] || a.priority - b.priority || a.room.number.localeCompare(b.room.number);
    });

  const setStatus = (id: string, num: string, s: HKStatus) => {
    actions.setRoom(id, { hkStatus: s, ...(s === "inspected" ? { assignedTo: null } : {}) }, `Room ${num} marked ${s.replace(/_/g, " ")}`);
    toast(`Room ${num} marked ${s}`);
  };

  // Spread dirty rooms across housekeepers, keeping each person on as few floors as possible
  const autoAssign = () => {
    const dirty = ctx.filter((c) => c.room.hkStatus === "dirty").sort((a, b) => a.room.floor - b.room.floor || a.priority - b.priority);
    if (!housekeepers.length || !dirty.length) return;
    const per = Math.ceil(dirty.length / housekeepers.length);
    dirty.forEach((c, i) => actions.setRoom(c.room.id, { assignedTo: housekeepers[Math.min(housekeepers.length - 1, Math.floor(i / per))].id }));
    actions.setRoom(dirty[0].room.id, {}, `Auto-assigned ${dirty.length} dirty rooms to ${housekeepers.length} housekeepers`);
    toast(`${dirty.length} rooms assigned across ${housekeepers.length} housekeepers`);
  };

  const urgent = ctx.filter((c) => c.room.hkStatus === "dirty" && (c.occ === "arrival" || c.occ === "turnover")).length;

  return (
    <div>
      <PageHeader
        title="Housekeeping"
        description={urgent ? `${urgent} rooms with guests arriving today are still dirty. They're at the top of the list.` : "Rooms are ordered by who arrives next."}
        actions={user?.role !== "housekeeping" && <Button size="sm" onClick={autoAssign}><Wand2 size={14} /> Auto-assign dirty rooms</Button>}
      />

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 mb-5">
        <Card className="px-4 py-3.5">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Rooms ready</span>
            <span className="tnum text-fg-muted">{ready} of {total} · {Math.round((ready / Math.max(1, total)) * 100)}%</span>
          </div>
          <Progress value={ready / Math.max(1, total)} />
        </Card>
        <Card className="px-4 py-3 flex gap-5 overflow-x-auto scroll-thin">
          {housekeepers.map((h) => {
            const mine = state.rooms.filter((r) => r.assignedTo === h.id);
            const left = mine.filter((r) => r.hkStatus === "dirty").length;
            return (
              <button key={h.id} onClick={() => setWho(who === h.id ? "all" : h.id)} className={cn("flex items-center gap-2.5 shrink-0 rounded-lg px-2 py-1 -mx-2", who === h.id && "bg-muted")}>
                <Avatar name={h.name} />
                <div className="text-left">
                  <div className="text-[13px] font-medium">{h.name.split(" ")[0]}</div>
                  <div className="text-xs text-fg-muted tnum">{left ? `${left} to clean` : mine.length ? "All done" : "No rooms"}</div>
                </div>
              </button>
            );
          })}
        </Card>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Segmented
          value={filter}
          onChange={setFilter}
          options={[
            { value: "todo", label: "To do", count: state.rooms.filter((r) => r.hkStatus === "dirty" || r.hkStatus === "clean").length },
            { value: "dirty", label: "Dirty", count: state.rooms.filter((r) => r.hkStatus === "dirty").length },
            { value: "ready", label: "Ready" },
            { value: "all", label: "All rooms" },
          ]}
        />
        <Select value={who} onChange={(e) => setWho(e.target.value)} className="h-8 w-48 text-[13px]" aria-label="Housekeeper">
          <option value="all">Everyone</option>
          <option value="none">Unassigned</option>
          {housekeepers.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
        </Select>
      </div>

      {list.length === 0 ? (
        <Card><EmptyState icon={Sparkles} title="Nothing to clean" description="Every room in this view is ready." /></Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
          {list.map((c) => {
            const g = c.arrival ? state.guests.find((x) => x.id === c.arrival!.guestId) : c.occupant ? state.guests.find((x) => x.id === c.occupant!.guestId) : undefined;
            const type = state.roomTypes.find((t) => t.id === c.room.typeId);
            const hot = c.room.hkStatus === "dirty" && (c.occ === "arrival" || c.occ === "turnover");
            const tickets = state.tickets.filter((t) => t.roomId === c.room.id && t.status !== "resolved");
            return (
              <Card key={c.room.id} className={cn("p-4 flex flex-col gap-3", hot && "border-bad/40")}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold tnum">{c.room.number}</span>
                      <span className="text-xs text-fg-muted">{type?.code}</span>
                    </div>
                    <div className={cn("text-xs", hot ? "text-bad font-medium" : "text-fg-muted")}>
                      {OCC_LABEL[c.occ]}{c.arrival && ` · from ${state.settings.checkInTime}`}
                    </div>
                  </div>
                  <HKBadge status={c.room.hkStatus} />
                </div>

                {(g || tickets.length > 0) && (
                  <div className="text-xs text-fg-muted space-y-1">
                    {g && (
                      <div className="flex items-center gap-1.5">
                        {g.vip && <Star size={12} className="text-warn" />}
                        {guestName(g)}{g.preferences.length > 0 && ` · ${g.preferences.join(", ")}`}
                      </div>
                    )}
                    {tickets.map((t) => <div key={t.id} className="flex items-center gap-1.5 text-warn"><Wrench size={12} /> {t.title}</div>)}
                  </div>
                )}

                <div className="mt-auto flex items-center gap-2 pt-1">
                  <Select
                    value={c.room.assignedTo ?? ""}
                    onChange={(e) => actions.setRoom(c.room.id, { assignedTo: e.target.value || null })}
                    className="h-8 text-xs flex-1"
                    aria-label={`Assign room ${c.room.number}`}
                    disabled={user?.role === "housekeeping"}
                  >
                    <option value="">Unassigned</option>
                    {housekeepers.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </Select>
                  {c.room.hkStatus === "dirty" && (
                    <Button size="sm" variant="primary" onClick={() => setStatus(c.room.id, c.room.number, "clean")}><Sparkles size={13} /> Clean</Button>
                  )}
                  {c.room.hkStatus === "clean" && user?.role !== "housekeeping" && (
                    <Button size="sm" onClick={() => setStatus(c.room.id, c.room.number, "inspected")}><CheckCheck size={13} /> Inspect</Button>
                  )}
                  {(c.room.hkStatus === "clean" || c.room.hkStatus === "inspected") && (
                    <Button size="sm" variant="ghost" onClick={() => setStatus(c.room.id, c.room.number, "dirty")}>Dirty</Button>
                  )}
                  {c.room.hkStatus === "out_of_order" && <Badge tone="bad">Blocked by maintenance</Badge>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
