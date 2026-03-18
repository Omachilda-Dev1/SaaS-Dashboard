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
      <h3 className="text-sm font-medium text-foreground/60 mb-2">
        {kpi.title}
      </h3>
      <div className="flex items-end justify-between">
        <div className="text-3xl font-bold tracking-tight text-foreground">
          {kpi.value}
        </div>
        
        {/* We dynamically map the text color based directly on the API/mock status */}
        <div 
          className={`flex items-center text-sm font-medium ${
            isNeutral ? "text-foreground/50" : isPositive ? "text-emerald-500" : "text-red-500"
          }`}
        >
          {isNeutral ? (
            <Minus size={16} className="mr-1" />
          ) : isPositive ? (
            <ArrowUpRight size={16} className="mr-1" />
          ) : (
            <ArrowDownRight size={16} className="mr-1" />
          )}
          {Math.abs(kpi.change)}%
        </div>
      </div>
    </Card>
  );
}
