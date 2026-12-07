"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { AppUser, StaffRole } from "@/types/hotel";
import { homeFor } from "@/lib/permissions";

const KEY = "innflow-user";

interface AuthContextType {
  user: AppUser | null;
  loaded: boolean;
  login: (user: AppUser) => void;
  switchRole: (role: StaffRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch {
      localStorage.removeItem(KEY);
    }
    setLoaded(true);
  }, []);

  const persist = (u: AppUser | null) => {
    setUser(u);
    if (u) localStorage.setItem(KEY, JSON.stringify(u));
    else localStorage.removeItem(KEY);
  };

  const login = (u: AppUser) => {
    persist(u);
    router.push(homeFor(u.role));
  };

  const switchRole = (role: StaffRole) => {
    if (!user) return;
    persist({ ...user, role });
    router.push(homeFor(role));
  };

  const logout = () => {
    persist(null);
    router.push("/login");
  };

  return <AuthContext.Provider value={{ user, loaded, login, switchRole, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
