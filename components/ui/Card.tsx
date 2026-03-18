import React, { HTMLAttributes } from "react";

export function Card({ className = "", children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div 
      className={`bg-card text-card-foreground rounded-xl border border-border shadow-soft ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
}
