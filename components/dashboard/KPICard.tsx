import React from "react";
import { Card } from "@/components/ui/Card";
import { KPI } from "@/types";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface KPICardProps {
  kpi: KPI;
}

export function KPICard({ kpi }: KPICardProps) {
  const isPositive = kpi.trend === "up";
  const isNeutral = kpi.trend === "neutral";

  return (
    // Note our specific hover transition here! This is key for the dynamic "alive" feeling.
    <Card className="p-6 flex flex-col hover:border-brand-500/30 transition-colors duration-300">
      <h3 className="text-sm font-medium text-foreground/60 mb-2 truncate">
        {kpi.title}
      </h3>
      <div className="mt-auto space-y-1">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <div className="text-xl xl:text-2xl font-bold tracking-tighter text-foreground truncate">
            {kpi.value}
          </div>
          
          <div 
            className={`flex items-center text-[10px] xl:text-xs font-black px-1.5 py-0.5 rounded-lg shrink-0 ${
              isNeutral 
                ? "bg-surface-100 dark:bg-surface-800 text-foreground/50" 
                : isPositive 
                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" 
                  : "bg-rose-500/10 text-rose-500 border border-rose-500/20"
            }`}
          >
            {isNeutral ? (
              <Minus size={12} className="mr-1" />
            ) : isPositive ? (
              <ArrowUpRight size={12} className="mr-1" />
            ) : (
              <ArrowDownRight size={12} className="mr-1" />
            )}
            {Math.abs(kpi.change)}%
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground/60 font-black uppercase tracking-[0.1em]">vs last month</p>
      </div>
    </Card>
  );
}
