"use client";

import React, { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Role } from "@/types";
import PageWrapper from "@/components/ui/PageWrapper";
import { 
  Settings as SettingsIcon, 
  Palette, 
  Lock, 
  Check,
  Moon, 
  Sun, 
  Monitor, 
  ShieldAlert,
  CreditCard
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { user, login } = useAuth();
  const [activeTab, setActiveTab] = useState("general");

  const tabs = [
    { id: "general", label: "General", icon: SettingsIcon },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "security", label: "Security", icon: Lock },
    { id: "billing", label: "Billing", icon: CreditCard },
  ];

  const switchRole = (newRole: Role) => {
    if (user?.email) {
      login(user.email, newRole);
    }
  };

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your workspace preferences and account security.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Tabs Sidebar */}
          <div className="lg:w-64 shrink-0 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-bold transition-all",
                  activeTab === tab.id 
                    ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                    : "text-muted-foreground hover:bg-surface-50 dark:hover:bg-surface-800 hover:text-foreground"
                )}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content Area */}
          <div className="flex-1 space-y-8">
            {activeTab === "general" && (
              <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-8">
                <div className="space-y-6">
                  <h3 className="font-bold text-xl">General Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Workspace Name</label>
                      <input 
                        type="text" 
                        defaultValue="My Enterprise SaaS" 
                        className="w-full bg-surface-50 dark:bg-surface-800/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-brand-500/50 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Contact Email</label>
                      <input 
                        type="email" 
                        defaultValue="admin@saasbase.com" 
                        className="w-full bg-surface-50 dark:bg-surface-800/50 border border-border rounded-xl px-4 py-2.5 text-sm focus:ring-1 focus:ring-brand-500/50 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-8 border-t border-border space-y-6">
                  <h3 className="font-bold text-xl text-brand-500 flex items-center gap-2">
                    <ShieldAlert size={20} /> Developer Demo Tools
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed italic">
                    Instantly switch your active user role globally to test the RBAC (Role-Based Access Control) system.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {["admin", "editor", "viewer"].map((role) => (
                      <button
                        key={role}
                        onClick={() => switchRole(role as Role)}
                        className={cn(
                          "px-6 py-2.5 rounded-xl text-xs font-bold transition-all border shadow-sm flex items-center gap-2",
                          user?.role === role 
                            ? "bg-brand-500 text-white border-brand-500" 
                            : "bg-surface-50 dark:bg-surface-800 text-foreground border-border hover:bg-surface-100"
                        )}
                      >
                        {user?.role === role && <Check size={14} />}
                        <span className="capitalize">{role}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-border flex justify-end">
                    <button className="px-8 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-brand-500/20 active:scale-95">
                        Save Changes
                    </button>
                </div>
              </div>
            )}

            {activeTab === "appearance" && (
              <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-8">
                <h3 className="font-bold text-xl">Appearance</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { id: "light", label: "Light Mode", icon: Sun },
                    { id: "dark", label: "Dark Mode", icon: Moon },
                    { id: "system", label: "System Default", icon: Monitor },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => setTheme(mode.id as "light" | "dark" | "system")}
                      className={cn(
                        "p-6 rounded-2xl flex flex-col items-center gap-4 transition-all border shadow-sm group",
                        theme === mode.id 
                          ? "bg-brand-500/5 border-brand-500 text-brand-500" 
                          : "bg-surface-50 dark:bg-surface-800 text-muted-foreground border-border hover:bg-surface-100"
                      )}
                    >
                      <div className={cn(
                        "p-4 rounded-2xl transition-all",
                        theme === mode.id ? "bg-brand-500 text-white shadow-lg" : "bg-card text-muted-foreground group-hover:scale-110"
                      )}>
                        <mode.icon size={32} />
                      </div>
                      <span className="text-sm font-bold uppercase tracking-wider">{mode.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "security" && (
              <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-6 flex flex-col items-center text-center py-20">
                <div className="w-20 h-20 bg-brand-500/10 text-brand-500 rounded-3xl flex items-center justify-center mb-4">
                   <Lock size={40} />
                </div>
                <h3 className="font-bold text-2xl">Advanced Security Settings</h3>
                <p className="text-muted-foreground max-w-sm">
                  We&apos;ve moved security settings to a dedicated page for better management of sessions and 2FA.
                </p>
                <div className="pt-4">
                   <a 
                    href="/settings/security" 
                    className="px-8 py-3 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-brand-500/20 active:scale-95 inline-block"
                   >
                     Go to Security Page
                   </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}

