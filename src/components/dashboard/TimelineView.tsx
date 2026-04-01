"use client";

import React, { memo, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import { formatDate } from "@/lib/utils/formatters";
import type { AIModel } from "@/lib/types/model";
import { Skeleton } from "@/components/ui/Skeleton";

interface TimelineViewProps {
  models: AIModel[];
  isLoading: boolean;
}

type TimelineRange = "all" | "2024" | "2025";

function TimelineViewInner({ models, isLoading }: TimelineViewProps) {
  const [range, setRange] = useState<TimelineRange>("all");

  const filteredModels = useMemo(() => {
    let filtered = [...models].sort(
      (a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
    );

    if (range === "2024") {
      filtered = filtered.filter((m) => m.releaseDate.startsWith("2024"));
    } else if (range === "2025") {
      filtered = filtered.filter((m) => m.releaseDate.startsWith("2025"));
    }

    return filtered;
  }, [models, range]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-surface/80 p-6">
        <Skeleton className="h-6 w-48 mb-4" />
        <Skeleton className="h-[300px] w-full" />
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface/80 backdrop-blur-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-primary">Release Timeline</h2>
        <div className="flex gap-1">
          {(["all", "2024", "2025"] as TimelineRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                range === r
                  ? "bg-accent/20 text-accent"
                  : "text-secondary hover:text-primary hover:bg-surface-hover"
              }`}
            >
              {r === "all" ? "All" : r}
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-x-auto pb-4">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border" />
        <div className="flex gap-1 min-w-max px-4 relative">
          {filteredModels.map((model, index) => {
            const color = COMPANY_COLORS[model.company] || "#6366f1";
            const size = model.parameterCount
              ? Math.max(24, Math.min(48, Math.log2(model.parameterCount + 1) * 6))
              : 28;

            return (
              <motion.div
                key={model.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: Math.min(index * 0.02, 0.5), duration: 0.3 }}
                className="flex flex-col items-center group cursor-pointer"
                style={{ width: Math.max(size + 20, 50) }}
              >
                <div className="text-[9px] text-secondary mb-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-center font-medium">
                  {model.name}
                </div>
                <div
                  className="rounded-full border-2 hover:scale-125 transition-transform duration-200 relative z-10"
                  style={{
                    width: size,
                    height: size,
                    backgroundColor: `${color}30`,
                    borderColor: color,
                  }}
                  title={`${model.name} - ${formatDate(model.releaseDate)}`}
                />
                <div className="text-[8px] text-secondary mt-1 opacity-60 font-mono">
                  {new Date(model.releaseDate).toLocaleDateString("en-US", { month: "short", year: "2-digit" })}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-border">
        {Object.entries(COMPANY_COLORS)
          .filter(([id]) => models.some((m) => m.company === id))
          .map(([id, color]) => (
            <div key={id} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
              <span className="text-[10px] text-secondary capitalize">{id}</span>
            </div>
          ))}
      </div>
    </div>
  );
}

export const TimelineView = memo(TimelineViewInner);
