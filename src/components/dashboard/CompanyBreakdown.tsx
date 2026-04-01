"use client";

import React, { memo, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { AIModel } from "@/lib/types/model";
import { Skeleton } from "@/components/ui/Skeleton";

interface CompanyBreakdownProps {
  models: AIModel[];
  isLoading: boolean;
  onCompanyClick?: (company: string) => void;
}

function CompanyBreakdownInner({ models, isLoading, onCompanyClick }: CompanyBreakdownProps) {
  const chartData = useMemo(() => {
    const counts: Record<string, number> = {};
    models.forEach((m) => {
      counts[m.company] = (counts[m.company] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([company, count]) => ({
        name: company,
        value: count,
        color: COMPANY_COLORS[company] || "#6366f1",
      }))
      .sort((a, b) => b.value - a.value);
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
      <h2 className="text-lg font-semibold text-primary mb-4">
        Models by Company
      </h2>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={110}
            paddingAngle={2}
            dataKey="value"
            onClick={(entry) => entry.name && onCompanyClick?.(entry.name)}
            cursor="pointer"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                stroke="var(--color-background)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
            formatter={(value, name) => [`${value} models`, name as string]}
          />
          <Legend
            formatter={(value: string) => (
              <span className="text-xs capitalize">{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export const CompanyBreakdown = memo(CompanyBreakdownInner);
