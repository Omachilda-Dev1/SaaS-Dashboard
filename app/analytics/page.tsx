"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Target, 
  Users,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RevenueLineChart } from "@/components/charts/RevenueLineChart";

const stats = [
  { label: "Total Revenue", value: "$124,592", change: "+12.5%", positive: true, icon: TrendingUp },
  { label: "Active Users", value: "8,432", change: "+5.2%", positive: true, icon: Users },
  { label: "Conversion Rate", value: "3.24%", change: "-2.1%", positive: false, icon: Target },
  { label: "Server Load", value: "42%", change: "Healthy", positive: true, icon: Activity },
];

export default function AnalyticsPage() {
  return (
    <PageWrapper>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics Overview</h1>
            <p className="text-muted-foreground">Real-time data and performance metrics.</p>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-surface-50 dark:bg-surface-800 border border-border rounded-xl text-sm font-bold hover:bg-surface-100 transition-all">Download Report</button>
            <button className="px-4 py-2 bg-brand-500 text-white rounded-xl text-sm font-bold hover:bg-brand-600 transition-all shadow-lg shadow-brand-500/20">Last 30 Days</button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-card p-6 rounded-3xl border border-border shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-brand-500/10 text-brand-500 rounded-2xl group-hover:scale-110 transition-transform">
                  <stat.icon size={24} />
                </div>
                <div className={cn(
                  "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg",
                  stat.positive ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                )}>
                  {stat.positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {stat.change}
                </div>
              </div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</h3>
              <p className="text-2xl font-bold tabular-nums">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-card p-8 rounded-3xl border border-border shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-bold text-xl">Revenue Performance</h3>
              <div className="flex gap-2">
                <div className="flex items-center gap-2 px-3 py-1 bg-surface-50 dark:bg-surface-800 rounded-lg text-xs font-bold border border-border">
                  <div className="w-2 h-2 rounded-full bg-brand-500"></div>
                  Income
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-surface-50 dark:bg-surface-800 rounded-lg text-xs font-bold border border-border">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  Expenses
                </div>
              </div>
            </div>
            <div className="h-[400px]">
              <RevenueLineChart />
            </div>
          </div>

          <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <h3 className="font-bold text-xl">Active Events</h3>
            <div className="space-y-4">
              {[1, 2, 3, 4].map((_, i) => (
                <div key={i} className="flex gap-4 p-4 rounded-2xl hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors border border-transparent hover:border-border/50">
                  <div className="w-1.5 h-auto bg-brand-500 rounded-full"></div>
                  <div>
                    <p className="text-sm font-bold">Edge Server Sync</p>
                    <p className="text-xs text-muted-foreground">Region: North America East</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 w-[65%]"></div>
                      </div>
                      <span className="text-[10px] font-bold text-brand-500">65%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full py-3 bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 border border-border rounded-2xl text-xs font-bold transition-all flex items-center justify-center gap-2">
              <Activity size={14} />
              Live Monitoring
            </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

