"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Settings, LineChart } from "lucide-react";

// Our core navigation links mapping directly to our planned pages
const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Users", href: "/users", icon: Users },
  { name: "Revenue", href: "/revenue", icon: LineChart },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  // If we are on the login page, the Sidebar entirely unmounts (hides) itself
  if (pathname === "/login") return null;

  return (
    <div className="w-64 bg-card border-r border-border h-screen flex flex-col hidden md:flex shrink-0">
      <div className="p-6 font-bold text-2xl text-brand-500 dark:text-white tracking-tight">
        SaaSBase.
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          // Determine if this is the active route to apply a highlighted state
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-all text-sm font-medium ${
                isActive 
                  ? "bg-brand-500/10 text-brand-600 dark:text-brand-500" 
                  : "text-foreground/70 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-foreground"
              }`}
            >
              <Icon size={18} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
