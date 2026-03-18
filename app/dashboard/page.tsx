"use client";

import React, { useState, useEffect } from "react";
import { kpiData } from "@/lib/mockData";
import { KPICard } from "@/components/dashboard/KPICard";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";
import { PlanDonutChart } from "@/components/charts/PlanDonutChart";
import { SessionsAreaChart } from "@/components/charts/SessionsAreaChart";
import { UsersBarChart } from "@/components/charts/UsersBarChart";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

import PageWrapper from "@/components/ui/PageWrapper";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { Plus, Download, Filter } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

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
    <PageWrapper>
      <div className="space-y-8 pb-12">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Dashboard Overview
            </h1>
            <p className="text-foreground/60 text-sm mt-1 font-medium italic">
              Welcome back, {user?.name.split(' ')[0] || "Chioma"}! Here&apos;s a summary of your workspace activities.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2.5 bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 border border-border rounded-xl text-xs font-bold transition-all shadow-sm">
              <Filter size={14} /> Filters
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 border border-border rounded-xl text-xs font-bold transition-all shadow-sm">
              <Download size={14} /> Export
            </button>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-lg shadow-brand-500/20 active:scale-95">
              <Plus size={16} /> New Project
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpiData.map((kpi) => (
            <KPICard key={kpi.title} kpi={kpi} />
          ))}
        </div>

        {/* Primary Dashboard Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-xl">Revenue Growth</h3>
                <select className="bg-surface-50 dark:bg-surface-800 border-none text-xs font-bold rounded-lg px-3 py-1.5 focus:ring-1 focus:ring-brand-500/50">
                   <option>Weekly</option>
                   <option>Monthly</option>
                   <option>Yearly</option>
                </select>
              </div>
              <div className="h-[350px]">
                <RevenueLineChart />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <SessionsAreaChart />
              <UsersBarChart />
            </div>
          </div>

          <div className="space-y-8">
            <PlanDonutChart />
            <ActivityFeed />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
