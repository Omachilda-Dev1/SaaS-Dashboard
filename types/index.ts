export type Role = "admin" | "editor" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string; /* Optional property indicated by ? */
  lastActive: string;
}

export interface ChartData {
  name: string;        // e.g., "Jan", "Feb"
  revenue?: number;    // Line chart standard
  users?: number;      // Bar chart standard
  sessions?: number;   // Area chart standard
}

export interface KPI {
  title: string;
  value: string | number;
  change: number;      // Percentage change, e.g. 12.5
  trend: "up" | "down" | "neutral";
}

export interface PlanRevenue {
  name: string;        // e.g., "Free", "Pro", "Enterprise"
  value: number;       // The total revenue amount for the Donut chart
  color: string;       // HEX code for the specific slice
}
