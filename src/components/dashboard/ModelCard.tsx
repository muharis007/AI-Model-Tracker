"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Cpu, MessageSquare, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatContextWindow } from "@/lib/utils/formatters";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { AIModel } from "@/lib/types/model";

interface ModelCardProps {
  model: AIModel;
  index: number;
}

export function ModelCard({ model, index }: ModelCardProps) {
  const topBenchmarks = model.benchmarks
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const companyColor = COMPANY_COLORS[model.company] || "#6366f1";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3), duration: 0.3 }}
    >
      <Link href={`/models/${model.id}`} className="block group">
        <div className="relative rounded-xl border border-border bg-surface/80 backdrop-blur-sm p-5 hover:bg-surface-hover hover:border-accent/30 transition-all duration-200 h-full">
          {/* Company color accent */}
          <div
            className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
            style={{ backgroundColor: companyColor }}
          />

          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-primary group-hover:text-accent transition-colors truncate">
                {model.name}
              </h3>
              <p className="text-xs text-secondary capitalize mt-0.5">{model.company}</p>
            </div>
            <ExternalLink className="w-3.5 h-3.5 text-secondary opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2" />
          </div>

          {/* Description */}
          <p className="text-xs text-secondary line-clamp-2 mb-3">
            {model.description}
          </p>

          {/* Quick stats */}
          <div className="flex items-center gap-3 mb-3 text-xs text-secondary">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(model.releaseDate)}
            </div>
            {model.parameterCountLabel && (
              <div className="flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                {model.parameterCountLabel}
              </div>
            )}
            {model.contextWindow && (
              <div className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                {formatContextWindow(model.contextWindow)}
              </div>
            )}
          </div>

          {/* Benchmark bars */}
          {topBenchmarks.length > 0 && (
            <div className="space-y-1.5 mb-3">
              {topBenchmarks.map((bench) => (
                <div key={bench.benchmarkId} className="flex items-center gap-2">
                  <span className="text-[10px] text-secondary uppercase w-16 shrink-0 truncate">
                    {bench.benchmarkId}
                  </span>
                  <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent/70"
                      style={{ width: `${Math.min(bench.score, 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-secondary w-10 text-right">
                    {bench.scoreFormatted}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <Badge variant="license" license={model.license}>
              {model.license}
            </Badge>
            {model.modality.slice(0, 2).map((mod) => (
              <Badge key={mod} variant="outline">
                {mod}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
