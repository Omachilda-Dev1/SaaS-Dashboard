"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Moon, Sun, Monitor, User as UserIcon, ShieldAlert } from "lucide-react";
import { Role } from "@/types";

export default function SettingsPage() {
  // MUTATION EXAMLE: We are grabbing not just the data, but the Context setter modifiers!
  const { theme, setTheme } = useTheme();
  const { user, login } = useAuth(); // We use the `login` function to "trick" Context into rewriting our role

  // Helper to re-login the user specifically as a different role to test Role Based UI
  const switchRole = (newRole: Role) => {
    if (user?.email) {
      login(user.email, newRole);
    }
  };

  return (
    <div className="space-y-6 pb-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Settings
        </h1>
        <p className="text-foreground/60 text-sm mt-1">
          Manage your application preferences and test dashboard states.
        </p>
      </div>

      <div className="grid gap-6">
        {/* Appearance Settings UI Layer */}
        <Card className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-foreground">Appearance</h3>
              <p className="text-sm text-foreground/60 mt-1 mb-6">
                Customize the visual theme of the dashboard seamlessly.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button 
              variant={theme === "light" ? "primary" : "outline"} 
              onClick={() => setTheme("light")}
              className="w-32 gap-2"
            >
              <Sun size={16} /> Light
            </Button>
            <Button 
              variant={theme === "dark" ? "primary" : "outline"} 
              onClick={() => setTheme("dark")}
              className="w-32 gap-2"
            >
              <Moon size={16} /> Dark
            </Button>
            <Button 
              variant={theme === "system" ? "primary" : "outline"} 
              onClick={() => setTheme("system")}
              className="w-32 gap-2"
            >
              <Monitor size={16} /> System
            </Button>
          </div>
        </Card>

        {/* Developer Sandbox Panel */}
        <Card className="p-6 border-brand-500/20 bg-brand-500/5">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-bold tracking-tight text-brand-600 dark:text-brand-400 flex items-center gap-2">
                <ShieldAlert size={20} /> Developer Demo Tools
              </h3>
              <p className="text-sm text-foreground/70 mt-1 mb-6">
                Instantly switch your active user Role globally. Afterward, navigate back to the <strong>Users</strong> page to see the Action buttons magically disappear!
              </p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* The active button highlights green/puprple, others dim out using Context */}
            <Button 
              variant={user?.role === "admin" ? "primary" : "outline"} 
              onClick={() => switchRole("admin")}
              className={`w-full sm:w-auto gap-2 ${user?.role !== "admin" && "bg-background"}`}
            >
              <UserIcon size={16} /> Admin
            </Button>
            <Button 
              variant={user?.role === "editor" ? "primary" : "outline"} 
              onClick={() => switchRole("editor")}
              className={`w-full sm:w-auto gap-2 ${user?.role !== "editor" && "bg-background"}`}
            >
              <UserIcon size={16} /> Editor
            </Button>
            <Button 
              variant={user?.role === "viewer" ? "primary" : "outline"} 
              onClick={() => switchRole("viewer")}
              className={`w-full sm:w-auto gap-2 ${user?.role !== "viewer" && "bg-background"}`}
            >
              <UserIcon size={16} /> Viewer
            </Button>
          </div>
          
          <div className="mt-6 text-xs text-foreground/50 border-t border-brand-500/20 pt-4">
            Currently logged in as: <strong className="text-foreground">{user?.email}</strong> — Global Role: <strong className="text-foreground uppercase">{user?.role}</strong>
          </div>
        </Card>
      </div>
    </div>
  );
}
