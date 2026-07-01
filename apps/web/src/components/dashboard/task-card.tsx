"use client";

import { motion } from "framer-motion";
import { CheckCircle2, CircleDot, Clock3, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import type { TaskRecord } from "@/types/task";

type TaskCardProps = {
  task: TaskRecord;
  isSelected: boolean;
  onSelect: () => void;
  onToggleStatus: () => void;
  onBlock: () => void;
  onSetActive: () => void;
  index: number;
};

export function TaskCard({ task, isSelected, onSelect, onToggleStatus, onBlock, onSetActive, index }: TaskCardProps) {
  const statusConfig: Record<TaskRecord["status"], { icon: typeof CircleDot; color: string; bg: string; label: string }> = {
    active: { icon: CircleDot, color: "text-cyan-300", bg: "bg-cyan-400/10", label: "Active" },
    blocked: { icon: RotateCcw, color: "text-amber-300", bg: "bg-amber-400/10", label: "Blocked" },
    done: { icon: CheckCircle2, color: "text-emerald-300", bg: "bg-emerald-400/10", label: "Done" },
    archived: { icon: CircleDot, color: "text-neutral-400", bg: "bg-neutral-400/10", label: "Archived" },
  };

  const status = statusConfig[task.status];
  const StatusIcon = status.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      whileHover={{ scale: 1.01 }}
      onClick={onSelect}
      className={cn(
        "group relative cursor-pointer overflow-hidden rounded-2xl border p-4 transition-all duration-300",
        isSelected
          ? "border-cyan-400/40 bg-cyan-400/10 shadow-lg shadow-cyan-500/10"
          : "border-white/10 bg-slate-950/60 hover:border-white/20 hover:bg-white/5",
      )}
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusIcon className={cn("h-3.5 w-3.5", status.color)} />
            <p className="min-w-[160px] max-w-full truncate font-semibold text-white">{task.title}</p>
            <span className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] uppercase tracking-wider text-slate-400">
              {task.category}
            </span>
            <span className={cn("whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] uppercase tracking-wider", status.bg, status.color)}>
              {status.label}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-sm text-slate-400">
            <Clock3 className="h-3.5 w-3.5" />
            {task.estimated_minutes} min
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 md:justify-end">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.stopPropagation();
              onToggleStatus();
            }}
            className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/30 hover:bg-emerald-400/10 hover:text-emerald-100"
          >
            {task.status === "done" ? "Reopen" : "Mark done"}
          </motion.button>

          {task.status !== "blocked" && task.status !== "done" && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onBlock();
              }}
              className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/30 hover:bg-amber-400/10 hover:text-amber-100"
            >
              Block
            </motion.button>
          )}

          {task.status !== "active" && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                onSetActive();
              }}
              className="whitespace-nowrap rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-100"
            >
              Set active
            </motion.button>
          )}
        </div>
      </div>

      {/* Hover glow effect */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-cyan-500/0 via-cyan-500/5 to-purple-500/0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
    </motion.div>
  );
}