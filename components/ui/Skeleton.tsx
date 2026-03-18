import React from "react";

interface SkeletonProps {
  className?: string;
}

/**
 * A simple, reusable Skeleton primitive.
 * It uses Tailwind's `animate-pulse` to create a rhythmic "ghost" effect
 * and a neutral gray-200 / gray-800 background.
 */
export function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <div 
      className={`animate-pulse rounded-md bg-surface-200 dark:bg-surface-800/50 ${className}`} 
    />
  );
}
