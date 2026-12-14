import React from "react";
import { ArrowUpRight } from "lucide-react";

export interface StatusCardProps {
  status?: string;
  version?: string;
  title?: string;
  description?: string;
  metricLabel?: string;
  metricValue?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function StatusCard({
  status = "Production",
  version = "v2.4.0",
  title = "Edge API Cluster",
  description = "Global low-latency routing with automated failover and real-time health checks.",
  metricLabel = "Uptime",
  metricValue = "99.98%",
  actionLabel = "Inspect",
  onAction,
}: StatusCardProps) {
  return (
    <div className="group flex w-72 flex-col justify-between gap-5 rounded-2xl bg-white p-5 text-zinc-900 shadow-sm ring-1 ring-zinc-950/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/10 hover:ring-blue-500/40 dark:bg-zinc-950 dark:text-zinc-100 dark:ring-white/10 dark:hover:shadow-blue-400/10 dark:hover:ring-blue-400/40">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ring-zinc-950/10 dark:bg-zinc-900 dark:ring-white/10">
          <span className="h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
          {status}
        </span>
        <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {version}
        </span>
      </div>

      <div className="space-y-1.5">
        <h3 className="text-base font-bold tracking-tight">{title}</h3>
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
          {description}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-950/10 pt-3.5 dark:border-white/10">
        <div className="flex flex-col">
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
            {metricLabel}
          </span>
          <span className="text-sm font-bold">{metricValue}</span>
        </div>

        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ring-zinc-950/10 transition-all duration-200 group-hover:text-blue-600 group-hover:ring-blue-500/40 dark:bg-zinc-900 dark:ring-white/10 dark:group-hover:text-blue-400 dark:group-hover:ring-blue-400/40"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </div>
  );
}
