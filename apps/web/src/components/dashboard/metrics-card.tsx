"use client";

import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type MetricsCardProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  index: number;
  variant?: "default" | "gradient" | "glass";
};

export function MetricsCard({ icon: Icon, label, value, hint, index, variant = "default" }: MetricsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.5 }}
      whileHover={{ y: -4, scale: 1.02 }}
      className={cn("group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 hover:shadow-xl", variant === "gradient" ? "bg-gradient-to-br from-neutral-950 to-neutral-900 text-white border-neutral-800" : "bg-white border-neutral-200")}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className={cn("text-xs uppercase tracking-wider font-medium", variant === "gradient" ? "text-neutral-400" : "text-neutral-500")}>
            {label}
          </p>
          <div className={cn("mt-3 text-4xl font-bold tracking-tight", variant === "gradient" ? "text-white" : "text-neutral-950")}>
            {value}
          </div>
          <p className={cn("mt-2 text-sm leading-relaxed", variant === "gradient" ? "text-neutral-400" : "text-neutral-600")}>
            {hint}
          </p>
        </div>
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
            variant === "gradient" ? "bg-gradient-to-br from-cyan-400 to-blue-500 text-white shadow-lg shadow-cyan-500/30" : "bg-neutral-950 text-[#f9f9f7] shadow-md",
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}