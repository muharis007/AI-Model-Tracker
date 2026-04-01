"use client";

import React, { memo, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { AIModel } from "@/lib/types/model";
import { Skeleton } from "@/components/ui/Skeleton";

interface OpenVsClosedProps {
  models: AIModel[];
  isLoading: boolean;
}

function OpenVsClosedInner({ models, isLoading }: OpenVsClosedProps) {
  const stats = useMemo(() => {
    const open = models.filter(
      (m) => m.license === "open-source" || m.license === "open-weights"
    );
    const closed = models.filter(
      (m) => m.license === "proprietary" || m.license === "research-only"
    );

    const avgBenchmark = (arr: AIModel[]) => {
      const withBench = arr.filter((m) => m.benchmarks.length > 0);
      if (withBench.length === 0) return 0;
      return Math.round(
        withBench.reduce((sum, m) => {
          const avg = m.benchmarks.reduce((s, b) => s + b.score, 0) / m.benchmarks.length;
          return sum + avg;
        }, 0) / withBench.length
      );
    };

    const avgParams = (arr: AIModel[]) => {
      const withParams = arr.filter((m) => m.parameterCount);
      if (withParams.length === 0) return 0;
      return Math.round(
        withParams.reduce((sum, m) => sum + (m.parameterCount || 0), 0) / withParams.length
      );
    };

    return {
      chartData: [
        { category: "Count", "Open Source": open.length, Proprietary: closed.length },
        { category: "Avg Benchmark", "Open Source": avgBenchmark(open), Proprietary: avgBenchmark(closed) },
        { category: "Avg Params (B)", "Open Source": avgParams(open), Proprietary: avgParams(closed) },
      ],
      open: open.length,
      closed: closed.length,
    };
  }, [models]);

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
      <h2 className="text-lg font-semibold text-primary mb-2">
        Open Source vs Proprietary
      </h2>
      <p className="text-xs text-secondary mb-4">
        {stats.open} open source / open weights · {stats.closed} proprietary
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={stats.chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="category" tick={{ fill: "var(--color-secondary)", fontSize: 11 }} />
          <YAxis tick={{ fill: "var(--color-secondary)", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend wrapperStyle={{ fontSize: "12px" }} />
          <Bar dataKey="Open Source" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="Proprietary" fill="#ef4444" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const OpenVsClosed = memo(OpenVsClosedInner);
