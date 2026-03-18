"use client";

import PageWrapper from "@/components/ui/PageWrapper";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

const invoices = [
  { id: "#INV-2024-001", client: "Globex Corp", amount: "$1,299.00", status: "Paid", color: "text-emerald-500", bg: "bg-emerald-500/10", date: "Jan 12, 2024" },
  { id: "#INV-2024-002", client: "Initech", amount: "$499.00", status: "Pending", color: "text-amber-500", bg: "bg-amber-500/10", date: "Jan 14, 2024" },
  { id: "#INV-2024-003", client: "Umbrella Corp", amount: "$899.00", status: "Overdue", color: "text-rose-500", bg: "bg-rose-500/10", date: "Dec 30, 2023" },
];

export default function InvoicesPage() {
  return (
    <PageWrapper>
      <div className="space-y-8">
        <div className="flex justify-between items-center text-sm">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
            <p className="text-muted-foreground mt-1">Manage and track your billing history.</p>
          </div>
          <button className="px-6 py-2.5 bg-brand-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95">
            Create Invoice
          </button>
        </div>

        <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-surface-50 dark:bg-surface-800/50 border-b border-border">
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Invoice ID</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Client</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Date</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Status</th>
                  <th className="px-6 py-5 text-xs font-bold text-muted-foreground uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/20 transition-colors group">
                    <td className="px-6 py-5 text-sm font-bold text-foreground">{inv.id}</td>
                    <td className="px-6 py-5 text-sm text-muted-foreground">{inv.client}</td>
                    <td className="px-6 py-5 text-sm font-bold text-brand-500 tabular-nums">{inv.amount}</td>
                    <td className="px-6 py-5 text-sm text-muted-foreground">{inv.date}</td>
                    <td className="px-6 py-5">
                      <span className={cn("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border", inv.bg, inv.color, `border-${inv.color.split('-')[1]}-200/50`)}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <button className="p-2 bg-surface-50 dark:bg-surface-800 rounded-lg text-muted-foreground hover:text-brand-500 transition-colors border border-border/50">
                        <Download size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
