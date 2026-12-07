import React from "react";
import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function PageHeader({ title, description, actions }: { title: string; description?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-fg-muted mt-1">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function StatTile({ label, value, sub, delta, className }: { label: string; value: React.ReactNode; sub?: React.ReactNode; delta?: { value: number; goodWhenUp?: boolean }; className?: string }) {
  const up = delta && delta.value >= 0;
  const good = delta && (delta.goodWhenUp === false ? !up : up);
  return (
    <div className={cn("bg-card rounded-xl border border-border shadow-card px-4 py-3.5", className)}>
      <div className="text-xs text-fg-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tracking-tight">{value}</div>
      <div className="mt-1 flex items-center gap-2 text-xs text-fg-muted min-h-[16px]">
        {delta && Number.isFinite(delta.value) && (
          <span className={cn("font-medium whitespace-nowrap", good ? "text-good" : "text-bad")}>
            {up ? "▲" : "▼"} {Math.abs(delta.value).toFixed(1)}%
          </span>
        )}
        {sub}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }: { icon: LucideIcon; title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6">
      <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-fg-muted mb-3">
        <Icon size={18} />
      </div>
      <div className="text-sm font-medium">{title}</div>
      {description && <p className="text-sm text-fg-muted mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode; count?: number }[]; className?: string }) {
  return (
    <div className={cn("inline-flex items-center rounded-lg bg-muted p-0.5 overflow-x-auto max-w-full", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-7 px-2.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors flex items-center gap-1.5",
            value === o.value ? "bg-card text-fg shadow-card" : "text-fg-muted hover:text-fg",
          )}
        >
          {o.label}
          {o.count != null && <span className="text-2xs tnum text-fg-muted">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <div className={cn("h-8 w-8 rounded-full bg-muted text-fg-muted text-xs font-semibold flex items-center justify-center shrink-0", className)} aria-hidden>
      {initials}
    </div>
  );
}

export function Progress({ value, className, tone = "good" }: { value: number; className?: string; tone?: "good" | "accent" | "warn" }) {
  const color = tone === "good" ? "bg-good-bg" : tone === "warn" ? "bg-warn-bg" : "bg-accent";
  return (
    <div className={cn("h-1.5 rounded-full bg-muted overflow-hidden", className)} role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${Math.min(100, Math.max(0, value * 100))}%` }} />
    </div>
  );
}

export function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cn("px-4 py-2.5 text-left text-xs font-medium text-fg-muted whitespace-nowrap", className)}>{children}</th>;
}

export function Td({ children, className, ...rest }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return <td className={cn("px-4 py-3 text-sm whitespace-nowrap", className)} {...rest}>{children}</td>;
}
