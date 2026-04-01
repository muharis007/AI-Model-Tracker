"use client";

import React, { memo, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { AIModel } from "@/lib/types/model";
import { Skeleton } from "@/components/ui/Skeleton";

interface TrendChartProps {
  models: AIModel[];
  isLoading: boolean;
}

function TrendChartInner({ models, isLoading }: TrendChartProps) {
  const chartData = useMemo(() => {
    const modelsWithParams = models
      .filter((m) => m.parameterCount && m.parameterCount > 0)
      .sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());

    // Group by quarter
    const quarters: Record<string, Record<string, number>> = {};
    modelsWithParams.forEach((model) => {
      const date = new Date(model.releaseDate);
      const q = `${date.getFullYear()} Q${Math.ceil((date.getMonth() + 1) / 3)}`;

      if (!quarters[q]) quarters[q] = {};
      const company = model.company;
      quarters[q][company] = Math.max(
        quarters[q][company] || 0,
        model.parameterCount || 0
      );
    });

    return Object.entries(quarters)
      .map(([quarter, companies]) => ({
        quarter,
        ...companies,
      }))
      .sort((a, b) => a.quarter.localeCompare(b.quarter));
  }, [models]);

  const companies = useMemo(() => {
    const set = new Set<string>();
    models.forEach((m) => {
      if (m.parameterCount) set.add(m.company);
    });
    return Array.from(set);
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
        Parameter Count Growth
      </h2>
      <p className="text-xs text-secondary mb-4">
        Maximum model size per company per quarter (in billions)
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="quarter" tick={{ fill: "var(--color-secondary)", fontSize: 10 }} />
          <YAxis tick={{ fill: "var(--color-secondary)", fontSize: 10 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value) => [`${value}B`, ""]}
          />
          <Legend wrapperStyle={{ fontSize: "11px" }} />
          {companies.map((company) => (
            <Line
              key={company}
              type="monotone"
              dataKey={company}
              stroke={COMPANY_COLORS[company] || "#6366f1"}
              strokeWidth={2}
              dot={{ r: 3 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export const TrendChart = memo(TrendChartInner);
