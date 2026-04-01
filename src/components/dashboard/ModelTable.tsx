"use client";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatContextWindow } from "@/lib/utils/formatters";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { AIModel } from "@/lib/types/model";

interface ModelTableProps {
  models: AIModel[];
  sort: string;
  order: "asc" | "desc";
  onSort: (field: string) => void;
}

const columns = [
  { id: "name", label: "Model", sortable: true },
  { id: "company", label: "Company", sortable: true },
  { id: "releaseDate", label: "Released", sortable: true },
  { id: "parameterCount", label: "Parameters", sortable: true },
  { id: "contextWindow", label: "Context", sortable: true },
  { id: "license", label: "License", sortable: false },
  { id: "topScore", label: "Top Score", sortable: false },
];

export function ModelTable({ models, sort, order, onSort }: ModelTableProps) {
  const SortIcon = ({ id }: { id: string }) => {
    if (sort !== id) return <ArrowUpDown className="w-3 h-3 opacity-40" />;
    return order === "asc" ? (
      <ArrowUp className="w-3 h-3 text-accent" />
    ) : (
      <ArrowDown className="w-3 h-3 text-accent" />
    );
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-surface/80">
            {columns.map((col) => (
              <th
                key={col.id}
                className={`px-4 py-3 text-left text-xs font-medium text-secondary uppercase tracking-wider ${
                  col.sortable ? "cursor-pointer hover:text-primary select-none" : ""
                }`}
                onClick={() => col.sortable && onSort(col.id)}
              >
                <div className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable && <SortIcon id={col.id} />}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {models.map((model) => {
            const topBenchmark = model.benchmarks.length > 0
              ? model.benchmarks.reduce((best, cur) => (cur.score > best.score ? cur : best))
              : null;

            return (
              <tr
                key={model.id}
                className="hover:bg-surface-hover transition-colors group"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/models/${model.id}`}
                    className="flex items-center gap-2"
                  >
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: COMPANY_COLORS[model.company] || "#6366f1" }}
                    />
                    <span className="font-medium text-primary group-hover:text-accent transition-colors">
                      {model.name}
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3 text-secondary capitalize">{model.company}</td>
                <td className="px-4 py-3 text-secondary font-mono text-xs">
                  {formatDate(model.releaseDate)}
                </td>
                <td className="px-4 py-3 text-secondary font-mono text-xs">
                  {model.parameterCountLabel || (model.parameterCount ? `${model.parameterCount}B` : "—")}
                </td>
                <td className="px-4 py-3 text-secondary font-mono text-xs">
                  {model.contextWindow ? formatContextWindow(model.contextWindow) : "—"}
                </td>
                <td className="px-4 py-3">
                  <Badge variant="license" license={model.license}>
                    {model.license}
                  </Badge>
                </td>
                <td className="px-4 py-3 font-mono text-xs">
                  {topBenchmark ? (
                    <span className="text-accent font-medium">{topBenchmark.scoreFormatted}</span>
                  ) : (
                    <span className="text-secondary">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
