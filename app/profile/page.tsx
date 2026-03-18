"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { Mail, Shield, Bell, Globe, Camera, User as UserIcon } from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center bg-card p-8 rounded-3xl border border-border shadow-sm">
          <div className="relative group">
            <div className="w-32 h-32 rounded-3xl bg-brand-500/10 flex items-center justify-center text-4xl font-bold text-brand-500 border border-brand-500/20 overflow-hidden shadow-inner">
               {user?.avatarUrl ? (
                 <Image 
                  src={user.avatarUrl} 
                  alt="Profile" 
                  width={128}
                  height={128}
                  className="object-cover"
                />
               ) : (
                 <UserIcon size={48} />
               )}
            </div>
            <button className="absolute -bottom-2 -right-2 p-2.5 bg-brand-500 text-white rounded-xl shadow-lg hover:bg-brand-600 transition-all scale-0 group-hover:scale-100 origin-center duration-300">
              <Camera size={18} />
            </button>
          </div>
          
          <div className="flex-1 space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">{user?.name || "Chioma Admin"}</h1>
            <p className="text-muted-foreground flex items-center gap-2">
              <Mail size={16} /> {user?.email || "chioma@saas.io"}
            </p>
            <div className="pt-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 bg-brand-500/10 text-brand-500 rounded-full text-xs font-bold border border-brand-500/20 uppercase tracking-wider">{user?.role || "Administrator"}</span>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full text-xs font-bold border border-emerald-500/20 uppercase tracking-wider">Billing Manager</span>
            </div>
          </div>
          
          <button className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl font-bold transition-all shadow-lg shadow-brand-500/25 active:scale-95">
            Edit Profile
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <h3 className="font-bold text-xl">Account Security</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
                    <Shield size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Two-Factor Authentication</p>
                    <p className="text-xs text-muted-foreground">Enabled via Authenticator App</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-brand-500">Manage</button>
              </div>
              <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-500/10 text-brand-500 rounded-lg">
                    <Bell size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Session Management</p>
                    <p className="text-xs text-muted-foreground">3 active sessions detected</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-brand-500">Review</button>
              </div>
            </div>
          </div>

          <div className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <h3 className="font-bold text-xl">Localization</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-brand-500/10 text-brand-500 rounded-lg">
                    <Globe size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Language & Region</p>
                    <p className="text-xs text-muted-foreground">English (United States)</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-brand-500">Change</button>
              </div>
              <div className="flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-800/50 rounded-2xl border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
                    <UserIcon size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">Timezone</p>
                    <p className="text-xs text-muted-foreground">(GMT-08:00) Pacific Time</p>
                  </div>
                </div>
                <button className="text-xs font-bold text-brand-500">Edit</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
