"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { kpiData } from "@/lib/mockData";
import { KPICard } from "@/components/dashboard/KPICard";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";
import { PlanDonutChart } from "@/components/charts/PlanDonutChart";
import { SessionsAreaChart } from "@/components/charts/SessionsAreaChart";
import { UsersBarChart } from "@/components/charts/UsersBarChart";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export default function DashboardPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // Simulate a 1.2 second network delay to show off our beautiful skeletons
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mb-8">
          <div className="h-8 w-64 bg-surface-200 dark:bg-surface-800/50 animate-pulse rounded-md" />
        </div>
        <DashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Overview
        </h1>
        <p className="text-foreground/60 text-sm mt-1">
          Welcome back, <span className="font-medium text-foreground">{user?.name}</span>. Here's what's happening today.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi) => (
          <KPICard key={kpi.title} kpi={kpi} />
        ))}
      </div>

      {/* Primary Dashboard Grid. Notice the col-spans forcing layout width structure! */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2">
          <RevenueLineChart />
        </div>
        <div className="col-span-1">
          <PlanDonutChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SessionsAreaChart />
        <UsersBarChart />
      </div>

    </div>
  );
}
