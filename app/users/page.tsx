"use client";

import React from "react";
import { useAuth } from "@/context/AuthContext";
import { usersTableData } from "@/lib/mockData";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Trash2, Edit2, MoreVertical } from "lucide-react";

export default function UsersPage() {
  const { user: currentUser } = useAuth(); // Grabbing the current logged-in Identity!

  // Helper function to map our Role string to a specific styling Badge variant
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin": return "brand";
      case "editor": return "warning";
      case "viewer": return "default";
      default: return "default";
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Users Management
          </h1>
          <p className="text-foreground/60 text-sm mt-1">
            Manage your team members and their account permissions here.
          </p>
        </div>
        
        {/* Only Admins can seemingly "Add User" */}
        {currentUser?.role === "admin" && (
          <Button variant="primary">
            Add User
          </Button>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          {/* Using a standard HTML table for perfectly aligned grid data */}
          <table className="w-full text-sm text-left">
            <thead className="bg-surface-50 dark:bg-surface-800/50 border-b border-border text-foreground/70 font-medium whitespace-nowrap">
              <tr>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Last Active</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {usersTableData.map((userRow) => (
                <tr key={userRow.id} className="hover:bg-surface-50/50 dark:hover:bg-surface-800/20 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-foreground">{userRow.name}</div>
                    <div className="text-foreground/60 text-xs mt-0.5">{userRow.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap capitalize">
                    {/* We pass the calculated variant back into the primitive component we built! */}
                    <Badge variant={getRoleBadgeVariant(userRow.role)}>
                      {userRow.role}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-foreground/60">
                    {userRow.lastActive}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    
                    {/* 👇 ROLE-BASED CONDITIONAL RENDERING 👇 */}
                    
                    {currentUser?.role === "admin" ? (
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm" className="text-foreground/70 h-8 w-8 p-0">
                          <Edit2 size={16} />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 h-8 w-8 p-0">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    ) : currentUser?.role === "editor" ? (
                      <div className="flex justify-end gap-2 text-foreground/40">
                        <span className="text-xs italic mr-2 mt-2">Cannot delete</span>
                        <Button variant="ghost" size="sm" className="text-foreground/70 h-8 w-8 p-0">
                          <MoreVertical size={16} />
                        </Button>
                      </div>
                    ) : (
                      <span className="text-foreground/40 text-xs italic">Read-only permissions</span>
                    )}
                    
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      
      {/* Educational banner embedded smoothly inside the UI! */}
      <div className="mt-8 p-4 bg-brand-500/10 border border-brand-500/20 rounded-lg text-sm text-brand-600 dark:text-brand-400">
        <strong>Learning Note:</strong> You are currently viewing this page as an <strong>{currentUser?.role || 'admin'}</strong>. 
        Notice how the Action buttons on the right side of the table conditionally render (or don&apos;t render) based specifically on your role state extracted from the `AuthContext`!
      </div>
    </div>
  );
}
