"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  gradient?: boolean;
  className?: string;
};

export function ProgressBar({
  value,
  max = 100,
  size = "md",
  showLabel = false,
  label,
  animated = true,
  gradient = true,
  className,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizeClasses = {
    sm: "h-1.5",
    md: "h-2.5",
    lg: "h-4",
  };

  return (
    <div className={cn("w-full", className)}>
      {(showLabel || label) && (
        <div className="mb-2 flex items-center justify-between">
          {label && <span className="text-xs font-medium text-neutral-600">{label}</span>}
          {showLabel && <span className="text-xs font-semibold text-neutral-950">{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className={cn("overflow-hidden rounded-full bg-neutral-100", sizeClasses[size])}>
        <motion.div
          initial={animated ? { width: 0 } : { width: `${percentage}%` }}
          animate={{ width: `${percentage}%` }}
          transition={animated ? { duration: 1, ease: "easeOut" } : { duration: 0 }}
          className={cn(
            "h-full rounded-full",
            gradient
              ? "bg-gradient-to-r from-cyan-400 via-emerald-400 to-lime-300"
              : "bg-neutral-950",
          )}
        />
      </div>
    </div>
  );
}