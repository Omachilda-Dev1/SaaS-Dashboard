"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { MessageSquare, UserPlus, ShoppingCart, CheckCircle2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

const notifications = [
  {
    id: 1,
    title: "New Team Member",
    description: "Sarah Connor has accepted your invitation to join the Project Alpha team.",
    time: "2 mins ago",
    icon: UserPlus,
    color: "text-brand-500",
    bg: "bg-brand-500/10",
    unread: true,
  },
  {
    id: 2,
    title: "Project Mention",
    description: "Marcus Wright mentioned you in a comment on the Q3 Financial Report.",
    time: "1 hour ago",
    icon: MessageSquare,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    unread: true,
  },
  {
    id: 3,
    title: "New Sale",
    description: "Enterprise Plan subscription purchased by Globex Corp ($1,299/mo).",
    time: "3 hours ago",
    icon: ShoppingCart,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    unread: false,
  },
  {
    id: 4,
    title: "Deployment Successful",
    description: "Production environment successfully updated to version 2.4.0-stable.",
    time: "5 hours ago",
    icon: CheckCircle2,
    color: "text-brand-500",
    bg: "bg-brand-500/10",
    unread: false,
  },
];

export default function NotificationsPage() {
  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
            <p className="text-muted-foreground mt-1">Stay updated with your workspace activities.</p>
          </div>
          <button className="text-sm font-bold text-brand-500 hover:text-brand-600 transition-colors flex items-center gap-2 px-4 py-2 bg-brand-500/10 rounded-xl">
             Mark all as read
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm">
          <div className="divide-y divide-border">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                className={cn(
                  "p-6 flex gap-4 transition-all hover:bg-surface-50 dark:hover:bg-surface-800/50 group cursor-pointer",
                  notif.unread && "bg-brand-500/[0.02]"
                )}
              >
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", notif.bg, notif.color)}>
                  <notif.icon size={24} />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-start">
                    <h3 className={cn("font-bold text-base", notif.unread ? "text-foreground" : "text-foreground/80")}>
                      {notif.title}
                    </h3>
                    <span className="text-xs text-muted-foreground font-medium">{notif.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">
                    {notif.description}
                  </p>
                  <div className="pt-2 flex gap-4">
                     <button className="text-xs font-bold text-brand-500 hover:underline">View Detail</button>
                     <button className="text-xs font-bold text-muted-foreground hover:text-rose-500 transition-colors flex items-center gap-1 opacity-0 group-hover:opacity-100">
                        <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
                {notif.unread && (
                  <div className="w-2.5 h-2.5 bg-brand-500 rounded-full mt-2 shrink-0 shadow-lg shadow-brand-500/50"></div>
                )}
              </div>
            ))}
          </div>
          <div className="p-4 bg-surface-50 dark:bg-surface-800/50 text-center">
             <button className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
                Load older notifications
             </button>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
