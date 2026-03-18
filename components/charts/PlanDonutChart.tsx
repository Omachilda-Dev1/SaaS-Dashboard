"use client";

import React from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { planRevenueData } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";

export function PlanDonutChart() {
  return (
    <Card className="p-6 flex flex-col h-full min-h-[350px]">
      <div className="mb-4">
        <h3 className="text-lg font-bold tracking-tight text-foreground">Revenue by Plan</h3>
        <p className="text-sm text-foreground/60">Distribution across active subscriptions</p>
      </div>
      <div className="flex-1 w-full h-full min-h-[250px] flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={planRevenueData}
              cx="50%"
              cy="50%"
              innerRadius={65} // Thins out the donut ring vs outer radius
              outerRadius={85}
              paddingAngle={5} // Creates aesthetic "cuts" between the Pie slices
              dataKey="value"
              stroke="none"
            >
              {planRevenueData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} /> // Direct fetch of our strict HEX codes from Mock Data
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
