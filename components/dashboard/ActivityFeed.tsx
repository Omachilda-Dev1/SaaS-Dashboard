"use client";

import { motion } from "framer-motion";
import { 
  UserPlus, 
  ShoppingCart, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle 
} from "lucide-react";
import { cn } from "@/lib/utils";

const activities = [
  {
    id: 1,
    type: "user",
    user: "Sarah Connor",
    action: "joined the team",
    time: "2 minutes ago",
    icon: UserPlus,
    iconBg: "bg-brand-500/20 text-brand-500",
  },
  {
    id: 2,
    type: "order",
    user: "New Subscription",
    action: "Enterprise Plan ($499/mo) purchased",
    time: "1 hour ago",
    icon: ShoppingCart,
    iconBg: "bg-emerald-500/10 text-emerald-500",
  },
  {
    id: 3,
    type: "comment",
    user: "Marcus Wright",
    action: "commented on Project Alpha",
    time: "3 hours ago",
    icon: MessageSquare,
    iconBg: "bg-amber-500/10 text-amber-500",
  },
  {
    id: 4,
    type: "system",
    user: "System Update",
    action: "Successfully migrated database to v2.4",
    time: "5 hours ago",
    icon: CheckCircle2,
    iconBg: "bg-brand-500/20 text-brand-500",
  },
  {
    id: 5,
    type: "alert",
    user: "Security Warning",
    action: "Multiple failed login attempts detected from IP 192.168.1.1",
    time: "Yesterday",
    icon: AlertCircle,
    iconBg: "bg-rose-500/10 text-rose-500",
  },
];

export default function ActivityFeed() {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="p-6 border-b border-border flex items-center justify-between">
        <h3 className="font-bold text-lg">Recent Activity</h3>
        <button className="text-xs text-brand-500 hover:underline font-medium">View All</button>
      </div>
      <div className="p-0">
        {activities.map((activity, index) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "flex gap-4 p-6 hover:bg-surface-50 dark:hover:bg-surface-800/30 transition-colors",
              index !== activities.length - 1 && "border-b border-border"
            )}
          >
            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center shrink-0", activity.iconBg)}>
              <activity.icon size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1">
                <span className="text-sm font-bold text-foreground">{activity.user}</span>
                <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">{activity.time}</span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed italic line-clamp-2">
                &quot;{activity.action}&quot;
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
