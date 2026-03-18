"use client";

import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { usePathname } from "next/navigation";
import { Bell, Moon, Sun, LogOut, Search, Command, ChevronDown, Menu } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onMenuClick: () => void;
}

export default function Navbar({ onMenuClick }: NavbarProps) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  
  const pathname = usePathname();
  if (pathname === "/login") return null;

  const getPageTitle = (path: string) => {
    if (path === "/dashboard" || path === "/") return "Overview";
    const segment = path.split("/").filter(Boolean).pop();
    return segment ? segment.charAt(0).toUpperCase() + segment.slice(1) : "Overview";
  };

  return (
    <header className="h-20 border-b border-border bg-card/80 backdrop-blur-md flex items-center justify-between px-8 shrink-0 z-10 sticky top-0 transition-all duration-300">
      <div className="flex items-center gap-4 lg:gap-8 flex-1">
        <button 
          onClick={onMenuClick}
          className="p-2 -ml-2 rounded-xl hover:bg-surface-100 dark:hover:bg-surface-800 md:hidden text-foreground transition-all"
        >
          <Menu size={20} />
        </button>
        <div className="text-xl font-bold text-foreground tracking-tight">
          {getPageTitle(pathname)}
        </div>
        
        <div className="hidden lg:flex items-center flex-1 max-w-md relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-brand-500 transition-colors" size={18} />
          <input 
            type="text" 
            placeholder="Search for data, users, or reports..." 
            className="w-full bg-surface-50 dark:bg-brand-900/40 border border-transparent focus:border-brand-500/50 focus:bg-card rounded-2xl py-2.5 pl-11 pr-16 text-sm transition-all outline-none shadow-sm group-hover:bg-surface-100 dark:group-hover:bg-surface-800 placeholder:text-muted-foreground/60 text-foreground"
          />
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 px-1.5 py-0.5 rounded border border-border bg-card text-[10px] font-bold text-muted-foreground shadow-sm">
            <Command size={10} />
            K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-surface-50 dark:bg-surface-800/50 p-1 rounded-2xl border border-border/50">
          <button 
            onClick={() => setTheme("light")}
            className={cn(
              "p-2 rounded-xl transition-all",
              theme === "light" ? "bg-card text-brand-500 shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Sun size={18} />
          </button>
          <button 
            onClick={() => setTheme("dark")}
            className={cn(
              "p-2 rounded-xl transition-all",
              theme === "dark" ? "bg-card text-brand-500 shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Moon size={18} />
          </button>
        </div>

        <button className="relative p-2.5 rounded-2xl bg-surface-50 dark:bg-surface-800/50 border border-border/50 text-muted-foreground hover:text-brand-500 transition-all group shadow-sm">
          <Bell size={20} className="group-hover:animate-ring" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-card"></span>
        </button>

        <div className="flex items-center gap-3 pl-4 border-l border-border/50 ml-2 group cursor-pointer">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-brand-500/10 flex items-center justify-center text-brand-500 font-bold border border-brand-500/20 overflow-hidden">
               <Image 
                src={user?.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop"} 
                alt="Avatar" 
                width={40}
                height={40}
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-lg border-2 border-card"></div>
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-sm font-bold text-foreground leading-none mb-1 group-hover:text-brand-500 transition-colors">{user?.name || "Chioma Admin"}</p>
            <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider tabular-nums">{user?.role || "Developer"}</p>
          </div>
          <ChevronDown size={14} className="text-muted-foreground group-hover:text-brand-500 transition-colors" />
        </div>

        <button 
          onClick={logout}
          className="ml-2 p-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white transition-all shadow-sm"
          title="Log out"
        >
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}
