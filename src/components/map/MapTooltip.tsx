"use client";

import type { DataCenter } from "@/lib/types/datacenter";

interface MapTooltipProps {
  dc: DataCenter | null;
  x: number;
  y: number;
}

export function MapTooltip({ dc, x, y }: MapTooltipProps) {
  if (!dc) return null;

  const statusColor =
    dc.status === "operational"
      ? "#22c55e"
      : dc.status === "under-construction"
      ? "#f59e0b"
      : "#60a5fa";

  return (
    <div
      className="pointer-events-none fixed z-50 rounded-lg border border-white/10 bg-[#111118]/95 backdrop-blur-md px-4 py-3 shadow-xl text-sm text-white min-w-[200px]"
      style={{ left: x + 14, top: y - 14 }}
    >
      <p className="font-semibold text-white/90">{dc.name}</p>
      <p className="text-white/50 text-xs mt-0.5">
        {dc.city}, {dc.country}
      </p>
      <div className="mt-2 space-y-1 text-xs text-white/60">
        <div className="flex justify-between gap-4">
          <span>Company</span>
          <span className="text-white/80 capitalize">{dc.company}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span>Status</span>
          <span style={{ color: statusColor }} className="capitalize">
            {dc.status.replace("-", " ")}
          </span>
        </div>
        {dc.gpuType && (
          <div className="flex justify-between gap-4">
            <span>GPU</span>
            <span className="text-white/80">{dc.gpuType}</span>
          </div>
        )}
        {dc.capacity && (
          <div className="flex justify-between gap-4">
            <span>Capacity</span>
            <span className="text-white/80">{dc.capacity}</span>
          </div>
        )}
      </div>
    </div>
  );
}
