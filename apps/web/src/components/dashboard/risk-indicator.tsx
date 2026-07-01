"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

type RiskIndicatorProps = {
  label: string;
  value: number;
  hint: string;
  index: number;
};

export function RiskIndicator({ label, value, hint, index }: RiskIndicatorProps) {
  const getRiskColor = (risk: number) => {
    if (risk > 70) return "from-rose-500 to-red-600";
    if (risk > 45) return "from-amber-400 to-orange-500";
    return "from-emerald-400 to-green-500";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.4 }}
      className="space-y-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-white">{label}</span>
        <span className="text-right text-slate-400">{hint}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ delay: index * 0.1 + 0.3, duration: 0.8, ease: "easeOut" }}
          className={cn("h-full rounded-full bg-gradient-to-r", getRiskColor(value))}
        />
      </div>
    </motion.div>
  );
}