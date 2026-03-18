"use client";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { usePathname } from "next/navigation";
import { Bell, Moon, Sun, LogOut } from "lucide-react";
import Image from "next/image";

export default function Navbar() {
  // Using our Context Hooks to cleanly pull global data into this specific component!
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0 z-10 sticky top-0">
      <div className="text-lg font-medium text-foreground capitalize">
        {/* Simple trick to extract page name from URL (e.g., /dashboard -> Dashboard) */}
        {pathname.replace("/", "") || "Overview"}
      </div>

      <div className="flex items-center gap-3">
        {/* Dark Mode Toggle Button */}
        <button 
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-full hover:bg-surface-100 dark:hover:bg-surface-800 text-foreground/70 transition-colors"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications Button */}
        <button className="p-2 rounded-full hover:bg-surface-100 dark:hover:bg-surface-800 text-foreground/70 transition-colors">
          <Bell size={18} />
        </button>

        {/* User Profile Mini-Card */}
        <div className="flex items-center gap-3 border-l border-border pl-4 ml-1">
          <Image 
            src={user?.avatarUrl || "https://images.unsplash.com/photo-1523824921871-d6f1a15151f1?w=150&h=150&fit=crop&crop=faces"} 
            alt="Avatar" 
            width={32}
            height={32}
            className="rounded-full border border-border" 
          />
          <div className="hidden sm:block text-sm">
            <p className="font-medium text-foreground leading-none mb-1">{user?.name || "Guest"}</p>
            <p className="text-xs text-foreground/60 leading-none capitalize">{user?.role || "no role"}</p>
          </div>
        </div>

        {/* Real Logout Button */}
        <button 
          onClick={logout}
          className="ml-2 p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
          title="Log out"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
