"use client";

import React, { memo, useMemo } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { BenchmarksResponse } from "@/lib/types/api";
import { Skeleton } from "@/components/ui/Skeleton";

interface BenchmarkChartProps {
  data: BenchmarksResponse | null;
  isLoading: boolean;
}

const CHART_COLORS = [
  "#6366f1",
  "#22d3ee",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];

function BenchmarkChartInner({ data, isLoading }: BenchmarkChartProps) {
  const chartData = useMemo(() => {
    if (!data) return [];

    const benchmarkIds = [...new Set(data.comparisons.flatMap((c) => c.scores.map((s) => s.benchmarkId)))];

    return benchmarkIds.map((benchId) => {
      const benchmark = data.benchmarks.find((b) => b.id === benchId);
      const entry: Record<string, string | number> = {
        benchmark: benchmark?.name || benchId,
      };

      data.comparisons.forEach((comparison) => {
        const score = comparison.scores.find((s) => s.benchmarkId === benchId);
        entry[comparison.modelName] = score?.score || 0;
      });

      return entry;
    });
  }, [data]);

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-surface/80 p-6">
        <Skeleton className="h-6 w-48 mb-4" />
        <Skeleton className="h-[350px] w-full" />
      </div>
    );
  }

  if (!data || data.comparisons.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-surface/80 p-6 text-center text-secondary">
        No benchmark data available
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-surface/80 backdrop-blur-sm p-6">
      <h2 className="text-lg font-semibold text-primary mb-4">
        Benchmark Comparison
      </h2>
      <ResponsiveContainer width="100%" height={400}>
        <RadarChart data={chartData}>
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis
            dataKey="benchmark"
            tick={{ fill: "var(--color-secondary)", fontSize: 11 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: "var(--color-secondary)", fontSize: 10 }}
          />
          {data.comparisons.map((comparison, index) => (
            <Radar
              key={comparison.modelId}
              name={comparison.modelName}
              dataKey={comparison.modelName}
              stroke={COMPANY_COLORS[comparison.modelId.split("-")[0]] || CHART_COLORS[index % CHART_COLORS.length]}
              fill={COMPANY_COLORS[comparison.modelId.split("-")[0]] || CHART_COLORS[index % CHART_COLORS.length]}
              fillOpacity={0.1}
              strokeWidth={2}
            />
          ))}
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: "12px" }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const BenchmarkChart = memo(BenchmarkChartInner);
