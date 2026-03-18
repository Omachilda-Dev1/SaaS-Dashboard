import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { Card } from "@/components/ui/Card";

/**
 * A layout-specific Skeleton that exactly mimics the Dashboard's structure.
 * This prevents layout shifting when the real data finally arrives.
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* KPI Cards Skeleton Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6">
            <Skeleton className="h-4 w-24 mb-4" /> {/* Label */}
            <Skeleton className="h-8 w-32 mb-2" /> {/* Value */}
            <Skeleton className="h-3 w-16" />      {/* Trend */}
          </Card>
        ))}
      </div>

      {/* Charts Skeleton Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <Skeleton className="h-4 w-32 mb-6" /> {/* Chart Title */}
          <Skeleton className="h-[300px] w-full" /> {/* Chart SVG Area */}
        </Card>
        <Card className="p-6">
          <Skeleton className="h-4 w-32 mb-6" />
          <Skeleton className="h-[300px] w-full" />
        </Card>
      </div>
    </div>
  );
}
