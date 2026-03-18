"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

/**
 * 💡 SENIOR LOGIC: Zod Schema
 * We define exactly what "Valid Data" looks like outside the component.
 */
const loginSchema = z.object({
  email: z.string().email("Please enter a valid business email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
});

// Extracting the TypeScript type directly from the Schema!
type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  // 💡 SENIOR LOGIC: React Hook Form
  // This centralizes ALL form state (errors, dirty fields, values)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "chioma@saas.io",
      password: "password123",
    },
  });

  const onFormSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    // Simulate network delay
    setTimeout(() => {
      login(data.email, "admin");
      router.push("/dashboard");
    }, 800);
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
            Welcome back
          </h1>
          <p className="text-foreground/60 text-sm">
            Enter your credentials to access the dashboard
          </p>
        </div>

        <Card className="p-8">
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email</label>
              <Input
                {...register("email")}
                type="email"
                placeholder="chioma@saas.io"
                className={errors.email ? "border-red-500 focus:ring-red-500" : ""}
              />
              {errors.email && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-foreground">Password</label>
                <a href="#" className="text-xs text-brand-500 hover:text-brand-600 font-medium tracking-tight">
                  Forgot password?
                </a>
              </div>
              <Input
                {...register("password")}
                type="password"
                placeholder="••••••••"
                className={errors.password ? "border-red-500 focus:ring-red-500" : ""}
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1 font-medium">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center gap-2 mt-2">
              <input 
                type="checkbox" 
                id="remember" 
                className="rounded border-border text-brand-500 focus:ring-brand-500 h-4 w-4"
              />
              <label htmlFor="remember" className="text-sm text-foreground/70 select-none">
                Remember me for 30 days
              </label>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
