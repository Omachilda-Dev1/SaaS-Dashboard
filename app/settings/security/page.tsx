"use client";

import React from "react";
import PageWrapper from "@/components/ui/PageWrapper";
import { Card } from "@/components/ui/Card";
import { 
  ShieldCheck, 
  Lock, 
  Smartphone, 
  History, 
  Laptop, 
  Smartphone as Phone, 
  AlertTriangle,
  ChevronRight,
  ShieldPlus
} from "lucide-react";

export default function SecurityPage() {
  const sessions = [
    { device: "MacBook Pro 14\"", location: "San Francisco, CA", time: "Active Now", icon: Laptop },
    { device: "iPhone 15 Pro", location: "San Francisco, CA", time: "2 hours ago", icon: Phone },
    { device: "Chrome on Windows", location: "London, UK", time: "Yesterday", icon: Laptop },
  ];

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Security Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your account security, sessions, and recovery options.</p>
          </div>
          <div className="bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-xl border border-emerald-500/20 text-sm font-bold flex items-center gap-2">
            <ShieldCheck size={18} />
            Account Protected
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Password Section */}
            <Card className="p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-border pb-6">
                <div className="p-3 bg-brand-500/10 text-brand-500 rounded-2xl">
                  <Lock size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Password</h3>
                  <p className="text-sm text-muted-foreground">Change your password or manage recovery options.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Current Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    className="w-full bg-surface-50 dark:bg-surface-800/50 border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-brand-500/50 transition-all font-mono"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">New Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    className="w-full bg-surface-50 dark:bg-surface-800/50 border border-border rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-brand-500/50 transition-all font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-brand-500/20 active:scale-95 text-sm">
                  Update Password
                </button>
              </div>
            </Card>

            {/* 2FA Section */}
            <Card className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl">
                    <ShieldPlus size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-xl">Two-Factor Authentication</h3>
                    <p className="text-sm text-muted-foreground">Add an extra layer of security to your account.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-1 bg-surface-50 dark:bg-surface-800 rounded-full border border-border px-4 py-2">
                  <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">Enabled</span>
                  <div className="w-10 h-5 bg-emerald-500 rounded-full relative shadow-inner">
                    <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>

              <div className="bg-surface-50 dark:bg-surface-800/50 border border-border rounded-2xl p-6 flex items-center justify-between group cursor-pointer hover:bg-surface-100 dark:hover:bg-surface-800 transition-all">
                <div className="flex items-center gap-4">
                  <Smartphone className="text-muted-foreground" size={24} />
                  <div>
                    <p className="font-bold text-sm">Authenticator App</p>
                    <p className="text-xs text-muted-foreground">Google Authenticator, Authy or similar</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-muted-foreground group-hover:text-brand-500 transition-all" />
              </div>
            </Card>

            {/* Active Sessions */}
            <Card className="p-8 space-y-6">
              <div className="flex items-center gap-3 border-b border-border pb-6">
                <div className="p-3 bg-amber-500/10 text-amber-500 rounded-2xl">
                  <History size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Active Sessions</h3>
                  <p className="text-sm text-muted-foreground">Manage your currently active logged-in devices.</p>
                </div>
              </div>

              <div className="space-y-4">
                {sessions.map((session, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-2xl border border-border/50 hover:bg-surface-50 dark:hover:bg-surface-800/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-surface-100 dark:bg-surface-800 rounded-lg">
                        <session.icon size={20} className="text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{session.device}</p>
                        <p className="text-xs text-muted-foreground">{session.location} • {session.time}</p>
                      </div>
                    </div>
                    {session.time !== "Active Now" && (
                      <button className="text-xs font-bold text-rose-500 hover:text-rose-600">Revoke</button>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="p-6 bg-brand-500 text-white space-y-4 border-none shadow-xl shadow-brand-500/20 overflow-hidden relative group">
              <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div>
              <ShieldCheck size={48} className="text-white/40" />
              <h4 className="text-xl font-bold font-black uppercase tracking-tight">Pro Tip: Password Strength</h4>
              <p className="text-sm text-white/80 leading-relaxed">
                Use at least 12 characters, including numbers and special symbols, to make your account practically impossible to crack.
              </p>
              <button className="w-full py-3 bg-white text-brand-500 font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-brand-50 transition-all active:scale-95">
                Learn Security Best Practices
              </button>
            </Card>

            <Card className="p-6 space-y-4 border-rose-500/20 bg-rose-500/5">
              <div className="flex items-center gap-2 text-rose-500">
                <AlertTriangle size={20} />
                <h4 className="font-bold uppercase tracking-wider text-xs">Danger Zone</h4>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Deleting your account is permanent and cannot be undone. All data will be lost.
              </p>
              <button className="w-full py-2.5 border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-bold transition-all uppercase tracking-widest">
                Delete Account
              </button>
            </Card>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
