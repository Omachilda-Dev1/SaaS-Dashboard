"use client";

import React from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { sessionsChartData } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";

export function SessionsAreaChart() {
  return (
    <Card className="p-6 flex flex-col h-full min-h-[300px]">
      <div className="mb-4">
        <h3 className="text-lg font-bold tracking-tight text-foreground">Active Sessions</h3>
        <p className="text-sm text-foreground/60">Weekly traffic map</p>
      </div>
      <div className="flex-1 w-full h-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sessionsChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            {/* Defining a custom aesthetic SVG Gradient to fill underneath the curve smoothly */}
            <defs>
              <linearGradient id="colorSessions" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#12560A" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#12560A" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
            />
            <Area 
              type="monotone" 
              dataKey="sessions" 
              stroke="#12560A" 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#colorSessions)" // Referencing the gradient explicitly!
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
