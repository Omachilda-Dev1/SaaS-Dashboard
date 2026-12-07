import React from "react";
import { cn } from "@/lib/utils";
import type { HKStatus, ReservationStatus, TicketPriority, TicketStatus } from "@/types/hotel";

export type Tone = "neutral" | "good" | "warn" | "bad" | "info" | "outline";

const tones: Record<Tone, string> = {
  neutral: "bg-muted text-fg-muted",
  good: "bg-good-bg/10 text-good",
  warn: "bg-warn-bg/20 text-warn",
  bad: "bg-bad-bg/10 text-bad",
  info: "bg-accent/10 text-info",
  outline: "border border-border text-fg-muted",
};

const dots: Record<Tone, string> = {
  neutral: "bg-fg-muted",
  good: "bg-good-bg",
  warn: "bg-warn-bg",
  bad: "bg-bad-bg",
  info: "bg-accent",
  outline: "bg-fg-muted",
};

export function Badge({ tone = "neutral", dot, className, children }: { tone?: Tone; dot?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-xs font-medium whitespace-nowrap", tones[tone], className)}>
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", dots[tone])} aria-hidden />}
      {children}
    </span>
  );
}

export const RES_STATUS: Record<ReservationStatus, { label: string; tone: Tone }> = {
  confirmed: { label: "Confirmed", tone: "info" },
  checked_in: { label: "In house", tone: "good" },
  checked_out: { label: "Checked out", tone: "neutral" },
  cancelled: { label: "Cancelled", tone: "outline" },
  no_show: { label: "No-show", tone: "bad" },
};

export const HK_STATUS: Record<HKStatus, { label: string; tone: Tone }> = {
  inspected: { label: "Inspected", tone: "good" },
  clean: { label: "Clean", tone: "good" },
  dirty: { label: "Dirty", tone: "warn" },
  out_of_order: { label: "Out of order", tone: "bad" },
};

export const PRIORITY: Record<TicketPriority, { label: string; tone: Tone }> = {
  urgent: { label: "Urgent", tone: "bad" },
  high: { label: "High", tone: "warn" },
  medium: { label: "Medium", tone: "info" },
  low: { label: "Low", tone: "neutral" },
};

export const TICKET_STATUS: Record<TicketStatus, { label: string; tone: Tone }> = {
  open: { label: "Open", tone: "warn" },
  in_progress: { label: "In progress", tone: "info" },
  resolved: { label: "Resolved", tone: "good" },
};

export function ResStatusBadge({ status }: { status: ReservationStatus }) {
  const s = RES_STATUS[status];
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

export function HKBadge({ status }: { status: HKStatus }) {
  const s = HK_STATUS[status];
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}
