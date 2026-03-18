import { User, ChartData, KPI, PlanRevenue } from "@/types";

export const currentUser: User = {
  id: "u_1",
  name: "Chioma Admin",
  email: "chioma@saas.io",
  role: "admin",
  avatarUrl: "https://images.unsplash.com/photo-1523824921871-d6f1a15151f1?w=150&h=150&fit=crop&crop=faces", // High quality female African avatar
  lastActive: "Just now",
};

export const kpiData: KPI[] = [
  { title: "Total Revenue", value: "$45,231.89", change: 20.1, trend: "up" },
  { title: "Active Users", value: "2,350", change: 15.5, trend: "up" },
  { title: "Churn Rate", value: "2.4%", change: -0.5, trend: "down" }, // Note: For churn, going down is visually positive
  { title: "MRR", value: "$12,450.00", change: 4.3, trend: "up" },
];

export const revenueChartData: ChartData[] = [
  { name: "Jan", revenue: 12500 },
  { name: "Feb", revenue: 15200 },
  { name: "Mar", revenue: 14000 },
  { name: "Apr", revenue: 21000 },
  { name: "May", revenue: 25000 },
  { name: "Jun", revenue: 31000 },
  { name: "Jul", revenue: 35000 },
  { name: "Aug", revenue: 33000 },
  { name: "Sep", revenue: 42000 },
  { name: "Oct", revenue: 48000 },
  { name: "Nov", revenue: 55000 },
  { name: "Dec", revenue: 62000 },
];

export const usersChartData: ChartData[] = [
  { name: "Jan", users: 120 },
  { name: "Feb", users: 150 },
  { name: "Mar", users: 100 },
  { name: "Apr", users: 220 },
  { name: "May", users: 310 },
  { name: "Jun", users: 380 },
];

export const sessionsChartData: ChartData[] = [
  { name: "Mon", sessions: 4000 },
  { name: "Tue", sessions: 3000 },
  { name: "Wed", sessions: 2000 },
  { name: "Thu", sessions: 2780 },
  { name: "Fri", sessions: 1890 },
  { name: "Sat", sessions: 2390 },
  { name: "Sun", sessions: 3490 },
];

export const planRevenueData: PlanRevenue[] = [
  { name: "Free", value: 0, color: "#9CA3AF" }, // Tailwind gray-400
  { name: "Pro", value: 45000, color: "#12560A" }, // Brand color
  { name: "Enterprise", value: 17000, color: "#111827" }, // Tailwind gray-900
];

export const usersTableData: User[] = [
  { id: "u_2", name: "Sarah Connor", email: "sarah@tech.co", role: "editor", lastActive: "2 hours ago" },
  { id: "u_3", name: "John Smith", email: "john@startup.io", role: "viewer", lastActive: "1 day ago" },
  { id: "u_4", name: "Emily Chen", email: "emily@design.studio", role: "admin", lastActive: "Just now" },
  { id: "u_5", name: "Michael Chang", email: "mike@enterprise.corp", role: "viewer", lastActive: "5 mins ago" },
];
