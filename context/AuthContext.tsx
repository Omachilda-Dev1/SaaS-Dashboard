"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Role } from "@/types";
import { currentUser as defaultMockUser } from "@/lib/mockData";

interface AuthContextType {
  user: User | null;
  login: (email: string, role?: Role) => void;
  logout: () => void;
}

// 1. Create the Context (the Empty Bucket)
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 2. Create the Provider (the Component that fills the Bucket)
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  // Check LocalStorage to "remember" user
  useEffect(() => {
    const savedUser = localStorage.getItem("saas-user");
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        
        // MIGRATION: Force Chioma if Alex exists
        // Also check if the user object has a 'name' property to avoid crash
        if (parsedUser && (parsedUser.name === "Alex Admin" || parsedUser.name === "Alex")) {
          setUser(defaultMockUser);
          localStorage.setItem("saas-user", JSON.stringify(defaultMockUser));
        } else {
          setUser(parsedUser);
        }
      } catch (e) {
        // If JSON is corrupted, fallback to default
        setUser(defaultMockUser);
      }
    } else {
      // If we are NOT on the login page, auto-login as Chioma for the demo
      // but let's be careful about infinite loops
      setUser(defaultMockUser); 
    }
  }, []);

  // Mock login function
  const login = (email: string, role: Role = "admin") => {
    const loggedInUser: User = {
      ...defaultMockUser,
      email,
      role,
      name: email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1), // Proper Case
    };
    setUser(loggedInUser);
    localStorage.setItem("saas-user", JSON.stringify(loggedInUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("saas-user");
    router.push("/login"); // Force redirection to login so they don't see Guest on Dashboard
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// 3. Create the Custom Hook (the secure way to access the Bucket)
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
