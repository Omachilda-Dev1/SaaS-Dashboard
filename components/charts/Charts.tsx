"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";

/** Categorical slots, fixed order (validated palette: blue, orange, aqua). */
export const SERIES = ["rgb(var(--accent))", "#f47230", "#00b894"];

const axisTick = { fontSize: 11, fill: "rgb(var(--axis))" };

export interface SeriesDef {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
}

function ChartTooltip({ active, payload, label, series, format, labelFormat }: {
  active?: boolean;
  payload?: { dataKey: string; value: number; color: string }[];
  label?: string;
  series: SeriesDef[];
  format: (v: number) => string;
  labelFormat?: (l: string) => string;
}) {
  if (!active || !payload?.length) return null;
  const rows = payload.filter((p) => p.value != null);
  if (!rows.length) return null;
  return (
    <div className="rounded-lg border border-border bg-card shadow-pop px-3 py-2 text-xs min-w-[140px]">
      <div className="text-fg-muted mb-1">{labelFormat ? labelFormat(String(label)) : label}</div>
      {rows.map((p) => {
        const s = series.find((x) => x.key === p.dataKey);
        return (
          <div key={p.dataKey} className="flex items-center gap-2 justify-between">
            <span className="flex items-center gap-1.5 text-fg-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
              {s?.label}
            </span>
            <span className="font-medium tnum text-fg">{format(p.value)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Legend({ series }: { series: SeriesDef[] }) {
  if (series.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
      {series.map((s, i) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <svg width="14" height="6" aria-hidden>
            <line x1="0" y1="3" x2="14" y2="3" stroke={s.color ?? SERIES[i]} strokeWidth="2" strokeDasharray={s.dashed ? "3 2" : undefined} />
          </svg>
          {s.label}
        </span>
      ))}
    </div>
  );
}

interface TrendProps {
  data: Record<string, string | number | null>[];
  xKey: string;
  series: SeriesDef[];
  format: (v: number) => string;
  xFormat?: (v: string) => string;
  labelFormat?: (v: string) => string;
  height?: number;
  domain?: [number, number | "auto"];
  marker?: { x: string; label: string };
  area?: boolean;
}

export function TrendChart({ data, xKey, series, format, xFormat, labelFormat, height = 240, domain, marker, area }: TrendProps) {
  const Chart = area ? AreaChart : LineChart;
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <Chart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color ?? SERIES[i]} stopOpacity={0.18} />
                <stop offset="100%" stopColor={s.color ?? SERIES[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid vertical={false} stroke="rgb(var(--grid))" />
          <XAxis dataKey={xKey} tick={axisTick} tickLine={false} axisLine={{ stroke: "rgb(var(--grid))" }} tickFormatter={xFormat} minTickGap={24} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={format} width={48} domain={domain} />
          <Tooltip
            cursor={{ stroke: "rgb(var(--axis))", strokeWidth: 1, strokeDasharray: "3 3" }}
            content={<ChartTooltip series={series} format={format} labelFormat={labelFormat} />}
          />
          {marker && <ReferenceLine x={marker.x} stroke="rgb(var(--axis))" strokeDasharray="2 3" label={{ value: marker.label, position: "insideTopLeft", fontSize: 11, fill: "rgb(var(--axis))" }} />}
          {series.map((s, i) =>
            area ? (
              <Area key={s.key} type="monotone" dataKey={s.key} stroke={s.color ?? SERIES[i]} strokeWidth={2} fill={`url(#fill-${s.key})`} strokeDasharray={s.dashed ? "4 3" : undefined} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "rgb(var(--card))" }} connectNulls={false} isAnimationActive={false} />
            ) : (
              <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color ?? SERIES[i]} strokeWidth={2} strokeDasharray={s.dashed ? "4 3" : undefined} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "rgb(var(--card))" }} connectNulls={false} isAnimationActive={false} />
            ),
          )}
        </Chart>
      </ResponsiveContainer>
    </div>
  );
}

export function ColumnChart({ data, xKey, series, format, xFormat, labelFormat, height = 240, stacked }: Omit<TrendProps, "domain" | "marker" | "area"> & { stacked?: boolean }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="20%">
          <CartesianGrid vertical={false} stroke="rgb(var(--grid))" />
          <XAxis dataKey={xKey} tick={axisTick} tickLine={false} axisLine={{ stroke: "rgb(var(--grid))" }} tickFormatter={xFormat} minTickGap={16} />
          <YAxis tick={axisTick} tickLine={false} axisLine={false} tickFormatter={format} width={48} />
          <Tooltip cursor={{ fill: "rgb(var(--fg) / 0.04)" }} content={<ChartTooltip series={series} format={format} labelFormat={labelFormat} />} />
          {series.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              stackId={stacked ? "a" : undefined}
              fill={s.color ?? SERIES[i]}
              stroke="rgb(var(--card))"
              strokeWidth={stacked ? 1 : 0}
              radius={!stacked || i === series.length - 1 ? [3, 3, 0, 0] : 0}
              maxBarSize={28}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Ranked horizontal bars in HTML: direct-labelled, readable, and accessible without hover. */
export function BarList({ items, format, className }: { items: { label: string; value: number; sub?: string }[]; format: (v: number) => string; className?: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="flex justify-between gap-3 mb-1">
            <span className="truncate">{i.label}</span>
            <span className="tnum text-fg-muted shrink-0">
              {i.sub && <span className="mr-2">{i.sub}</span>}
              <span className="text-fg font-medium">{format(i.value)}</span>
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent" style={{ width: `${(i.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
