"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  LineChart, 
  ShieldCheck, 
  UserCircle, 
  CreditCard, 
  FileText, 
  Bell, 
  ChevronDown,
  Search,
  PlusCircle,
  LogOut,
  Sun,
  Moon,
  LucideIcon
} from "lucide-react";

type NavSubItem = {
  name: string;
  href: string;
};

type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  subItems?: NavSubItem[];
  badge?: number;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

// Complex navigation structure with sub-items
const navGroups: NavGroup[] = [
  {
    label: "Main",
    items: [
      { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { name: "Analytics", href: "/analytics", icon: LineChart },
    ],
  },
  {
    label: "Management",
    items: [
      { 
        name: "Users", 
        href: "/users", 
        icon: Users,
        subItems: [
          { name: "All Users", href: "/users" },
          { name: "Roles", href: "/users/roles" },
          { name: "Permissions", href: "/users/permissions" },
        ]
      },
      { name: "Security", href: "/settings/security", icon: ShieldCheck },
    ],
  },
  {
    label: "Financial",
    items: [
      { name: "Revenue", href: "/revenue", icon: CreditCard },
      { name: "Invoices", href: "/revenue/invoices", icon: FileText },
    ],
  },
  {
    label: "Personal",
    items: [
      { name: "Profile", href: "/profile", icon: UserCircle },
      { name: "Notifications", href: "/notifications", icon: Bell, badge: 3 },
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import Image from "next/image";

interface SidebarProps {
  isMobile?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ isMobile, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleExpand = (name: string) => {
    setExpandedItems((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  if (pathname === "/login") return null;

  return (
    <div className={cn(
      "w-72 bg-card border-r border-border h-screen flex flex-col shrink-0 text-foreground transition-colors duration-300",
      !isMobile && "hidden md:flex"
    )}>
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center p-1.5 bg-brand-500/10 border border-brand-500/20 shadow-sm overflow-hidden dark:bg-brand-500/20">
          <Image src="/icon.png" alt="Logo" width={40} height={40} className="object-contain" />
        </div>
        <div>
          <div className="font-bold text-xl tracking-tighter leading-none bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent dark:from-white dark:to-brand-200">
            SaaS<span className="font-black">Base</span>
          </div>
          <div className="text-[10px] text-brand-600 dark:text-brand-100/60 font-black uppercase tracking-[0.2em] mt-1.5">
            Enterprise v2.4
          </div>
        </div>
      </div>

      <div className="px-4 mb-4">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-brand-500 transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="Search activities..." 
            className="w-full bg-surface-50 dark:bg-brand-900/20 border border-border/20 rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder:text-muted-foreground/50 text-foreground"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 bg-surface-100 dark:bg-brand-900/40 text-[10px] px-1.5 py-0.5 rounded text-muted-foreground/50 border border-border/50 font-bold">
            ⌘K
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-6 overflow-y-auto custom-scrollbar pb-6 scrollbar-hide">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <h3 className="px-4 text-[10px] font-black text-brand-600 dark:text-brand-200 uppercase tracking-[0.2em] mb-3">
              {group.label}
            </h3>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || (item.subItems && item.subItems.some(sub => pathname === sub.href));
                const isExpanded = expandedItems.includes(item.name);
                const hasSubItems = !!item.subItems;

                return (
                  <div key={item.name} className="space-y-0.5">
                    {hasSubItems ? (
                      <button
                        onClick={() => toggleExpand(item.name)}
                        className={cn(
                          "w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-all text-sm font-bold group text-left",
                          isActive 
                            ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                            : "hover:bg-brand-500/10 dark:hover:bg-brand-500/20 text-foreground/60 dark:text-brand-100/60 hover:text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={18} className={cn(isActive ? "text-white" : "text-brand-500/80 dark:text-brand-300/80 group-hover:text-brand-500 dark:group-hover:text-brand-300")} />
                          {item.name}
                        </div>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown size={14} className={cn(isActive ? "text-white" : "text-muted-foreground/50 dark:text-brand-100/30")} />
                        </motion.div>
                      </button>
                    ) : (
                      <Link
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-all text-sm font-bold group",
                          isActive 
                            ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                            : "hover:bg-brand-500/10 dark:hover:bg-brand-500/20 text-foreground/60 dark:text-brand-100/60 hover:text-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <Icon size={18} className={cn(isActive ? "text-white" : "text-brand-500/80 dark:text-brand-300/80 group-hover:text-brand-500 dark:group-hover:text-brand-300")} />
                          {item.name}
                        </div>
                        {item.badge && (
                          <span className={cn(
                            "text-[10px] px-1.5 py-0.5 rounded-full font-black tabular-nums",
                            isActive ? "bg-white text-brand-500" : "bg-brand-500 text-white"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    )}

                    <AnimatePresence>
                      {hasSubItems && isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="ml-9 border-l border-brand-500/10 space-y-0.5 py-1">
                            {item.subItems!.map((sub) => (
                              <Link
                                key={sub.name}
                                href={sub.href}
                                onClick={onClose}
                                className={cn(
                                  "block px-4 py-1.5 text-xs font-bold transition-all rounded-r-lg",
                                  pathname === sub.href 
                                    ? "text-brand-500 bg-brand-500/5" 
                                    : "text-foreground/40 hover:text-brand-500 hover:bg-brand-500/5"
                                )}
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-border bg-surface-50/50 dark:bg-black/20">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-surface-100/50 dark:bg-brand-500/5 border border-border/50 mb-3 group cursor-pointer hover:bg-surface-200 dark:hover:bg-brand-500/10 transition-all">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-500 font-black border-2 border-background overflow-hidden shadow-inner">
               {user?.avatarUrl ? (
                 <Image 
                  src={user.avatarUrl} 
                  alt="Avatar" 
                  width={40}
                  height={40}
                  className="object-cover"
                />
               ) : (
                 user?.name.charAt(0) || "C"
               )}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-lg border-2 border-background shadow-sm"></div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-black text-foreground truncate leading-none mb-1">{user?.name || "Chioma"}</div>
            <div className="text-[10px] text-muted-foreground font-black uppercase tracking-widest truncate">{user?.role || "Administrator"}</div>
          </div>
          
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="md:hidden p-2 hover:bg-brand-500/10 rounded-lg transition-colors text-muted-foreground hover:text-brand-500"
              title="Toggle Theme"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button className="md:hidden p-2 hover:bg-brand-500/10 rounded-lg transition-colors text-muted-foreground hover:text-brand-500 relative">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-rose-500 rounded-full border border-card"></span>
            </button>
            <button onClick={logout} className="p-2 hover:bg-rose-500/10 rounded-lg transition-colors text-muted-foreground hover:text-rose-500">
              <LogOut size={16} />
            </button>
          </div>
        </div>
        
        <button className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-brand-500 hover:bg-brand-600 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-brand-500/20 active:scale-95 text-xs">
          <PlusCircle size={16} />
          New Project
        </button>
      </div>
    </div>
  );
}
