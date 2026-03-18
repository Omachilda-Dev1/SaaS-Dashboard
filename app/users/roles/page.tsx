"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { ShieldCheck, UserCog, Key } from "lucide-react";

export default function RolesPage() {
  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Role Management</h1>
          <p className="text-muted-foreground mt-1 text-sm">Define and manage access levels for your workspace members.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Administrator", users: 2, icon: ShieldCheck, color: "text-rose-500", bg: "bg-rose-500/10" },
            { name: "Editor", users: 5, icon: UserCog, color: "text-amber-500", bg: "bg-amber-500/10" },
            { name: "Viewer", users: 12, icon: Key, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          ].map((role) => (
            <div key={role.name} className="bg-card p-8 rounded-3xl border border-border shadow-sm space-y-4 hover:border-brand-500/50 transition-colors group">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${role.bg} ${role.color} group-hover:scale-110 transition-transform`}>
                <role.icon size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg">{role.name}</h3>
                <p className="text-sm text-muted-foreground">{role.users} active members</p>
              </div>
              <button className="w-full py-2 bg-surface-50 dark:bg-surface-800 hover:bg-surface-100 rounded-xl text-xs font-bold transition-all border border-border">
                Manage Role
              </button>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
