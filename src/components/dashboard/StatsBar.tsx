"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Bot,
  Building2,
  Rocket,
  Unlock,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { formatContextWindow, formatRelativeTime } from "@/lib/utils/formatters";
import type { StatsResponse } from "@/lib/types/api";
import { SkeletonStats } from "@/components/ui/Skeleton";

function AnimatedNumber({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setCurrent(Math.min(Math.round(increment * step), value));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  return (
    <span>
      {current.toLocaleString()}
      {suffix}
    </span>
  );
}

export function StatsBar() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/stats")
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <SkeletonStats />;
  if (!stats) return null;

  const statItems = [
    {
      label: "Total Models",
      value: stats.totalModels,
      icon: Bot,
      color: "text-accent",
    },
    {
      label: "Companies",
      value: stats.totalCompanies,
      icon: Building2,
      color: "text-cyan-400",
    },
    {
      label: "Latest Release",
      displayValue: stats.latestRelease?.name || "N/A",
      icon: Rocket,
      color: "text-green-400",
    },
    {
      label: "Open Source",
      value: stats.openSourcePercentage,
      suffix: "%",
      icon: Unlock,
      color: "text-emerald-400",
    },
    {
      label: "Avg Context",
      displayValue: formatContextWindow(stats.averageContextWindow),
      icon: MessageSquare,
      color: "text-amber-400",
    },
    {
      label: "Last Refresh",
      displayValue: formatRelativeTime(stats.lastRefreshed),
      icon: RefreshCw,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {statItems.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05, duration: 0.3 }}
          className="relative rounded-xl border border-border bg-surface/80 backdrop-blur-sm p-4 hover:bg-surface-hover hover:border-border/80 transition-all duration-150 group"
        >
          <div className="flex items-center gap-2 mb-2">
            <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
            <span className="text-[11px] font-medium text-secondary uppercase tracking-wider">
              {stat.label}
            </span>
          </div>
          <div className="text-xl font-bold text-primary font-mono">
            {stat.displayValue ? (
              stat.displayValue
            ) : (
              <AnimatedNumber value={stat.value!} suffix={stat.suffix} />
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
