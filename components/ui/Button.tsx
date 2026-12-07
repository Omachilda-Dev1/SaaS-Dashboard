import React, { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "accent";
  size?: "xs" | "sm" | "md";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { children, variant = "secondary", size = "md", className, type = "button", ...props },
  ref,
) {
  const variants = {
    primary: "bg-primary text-primary-fg hover:bg-primary/85",
    accent: "bg-accent text-accent-fg hover:bg-accent/90",
    secondary: "bg-card text-fg border border-border hover:bg-muted",
    ghost: "text-fg-muted hover:text-fg hover:bg-muted",
    danger: "bg-card text-bad border border-border hover:bg-bad/10 hover:border-bad/30",
  };
  const sizes = {
    xs: "h-7 px-2 text-xs gap-1 rounded-md",
    sm: "h-8 px-3 text-[13px] gap-1.5 rounded-md",
    md: "h-9 px-3.5 text-sm gap-2 rounded-lg",
  };
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center font-medium whitespace-nowrap transition-colors disabled:opacity-50 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
});
