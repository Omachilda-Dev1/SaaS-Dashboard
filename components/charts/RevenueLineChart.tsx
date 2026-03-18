"use client";

import React from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { revenueChartData } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";

export function RevenueLineChart() {
  return (
    <Card className="p-6 flex flex-col h-full min-h-[350px]">
      <div className="mb-4">
        <h3 className="text-lg font-bold tracking-tight text-foreground">Revenue Overview</h3>
        <p className="text-sm text-foreground/60">Annual recurring revenue across 12 months</p>
      </div>
      <div className="flex-1 w-full h-full min-h-[250px]">
        {/* ResponsiveContainer forces the SVG to perfectly adapt to our Tailwind Grid layout dimensions! */}
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={revenueChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            {/* Minimalist faint grid behind the lines */}
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            
            {/* We rip out default black lines via axisLine={false} for a cleaner look */}
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} dy={10} />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "#9CA3AF" }} 
              tickFormatter={(value) => `$${value / 1000}k`} // Converts raw '45000' to nice '$45k'
            />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
            />
            {/* The actual mathematical Line drawing logic connected directly to our "revenue" mock property via dataKey */}
            <Line 
              type="monotone" 
              dataKey="revenue" 
              stroke="#635BFF" 
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 6, fill: "#12560A", strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
