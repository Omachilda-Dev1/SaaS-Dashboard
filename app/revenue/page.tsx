"use client";

import React from "react";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";
import { PlanDonutChart } from "@/components/charts/PlanDonutChart";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Download, Calendar } from "lucide-react";

export default function RevenuePage() {
  return (
    <div className="space-y-6 pb-8">
      {/* Elegant Page Header grouping Titles and Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Revenue Analytics
          </h1>
          <p className="text-foreground/60 text-sm mt-1">
            Detailed breakdown of your financial metrics and subscription health.
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Using our custom Button primitives with Lucide Icons passed as children */}
          <Button variant="outline" className="gap-2 text-foreground/70">
            <Calendar size={16} />
            Last 12 Months
          </Button>
          <Button variant="primary" className="gap-2">
            <Download size={16} />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Notice how insanely clean the markup is here? */}
      {/* We are dropping in massive, 100-line Chart components with single words: <RevenueLineChart /> */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2">
          <RevenueLineChart />
        </div>
        <div className="col-span-1">
          <PlanDonutChart />
        </div>
      </div>

      {/* Mocking the placeholder for a future data-heavy Ledger */}
      <Card className="p-6">
        <h3 className="text-lg font-bold tracking-tight text-foreground mb-4">
          Monthly Ledger
        </h3>
        <div className="text-sm text-foreground/60 bg-surface-50 dark:bg-surface-800/50 rounded-lg p-8 flex items-center justify-center border border-dashed border-border font-medium">
          Detailed transaction history / Invoice tables would be paginated logically here.
        </div>
      </Card>
    </div>
  );
}
