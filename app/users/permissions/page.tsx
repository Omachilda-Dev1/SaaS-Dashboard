"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { Lock, Key, Edit2, Shield } from "lucide-react";

export default function PermissionsPage() {
  return (
    <PageWrapper>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Permissions</h1>
          <p className="text-muted-foreground mt-1 text-sm">Fine-tune access control for specific resources and actions.</p>
        </div>

        <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden divide-y divide-border">
          {[
            { category: "Content Management", permissions: ["View", "Create", "Edit", "Delete"], icon: Edit2 },
            { category: "User Administration", permissions: ["Invite", "Deactivate", "Change Role"], icon: Shield },
            { category: "Financial Data", permissions: ["View Revenue", "Export Data", "Manage Billing"], icon: Key },
            { category: "System Configuration", permissions: ["API Settings", "Webhook Config"], icon: Lock },
          ].map((item) => (
            <div key={item.category} className="p-8 flex flex-col md:flex-row gap-6 md:items-center justify-between hover:bg-surface-50 dark:hover:bg-surface-800/20 transition-colors">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-brand-500/10 text-brand-500 rounded-2xl">
                  <item.icon size={24} />
                </div>
                <h3 className="font-bold text-lg">{item.category}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {item.permissions.map((p) => (
                  <span key={p} className="px-3 py-1 bg-surface-100 dark:bg-surface-800 rounded-lg text-xs font-bold border border-border/50 text-muted-foreground">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}
