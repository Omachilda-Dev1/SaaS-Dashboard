"use client";

import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { usersChartData } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";

export function UsersBarChart() {
  return (
    <Card className="p-6 flex flex-col h-full min-h-[300px]">
      <div className="mb-4">
        <h3 className="text-lg font-bold tracking-tight text-foreground">New Users</h3>
        <p className="text-sm text-foreground/60">Signups per month</p>
      </div>
      <div className="flex-1 w-full h-full min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={usersChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#9CA3AF" }} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
              cursor={{ fill: 'transparent' }}
            />
            {/* Using radius to curve the very top left/right edges of visually blocky bars for a modern look */}
            <Bar dataKey="users" fill="#0e4308" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
