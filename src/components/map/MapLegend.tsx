"use client";

import { COMPANY_COLORS } from "@/lib/utils/constants";

const STATUS_LEGEND = [
  { label: "Operational", color: "#22c55e" },
  { label: "Under Construction", color: "#f59e0b" },
  { label: "Planned", color: "#60a5fa" },
];

const TOP_COMPANIES = [
  "openai",
  "google",
  "meta",
  "microsoft",
  "amazon",
  "nvidia",
  "anthropic",
];

export function MapLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-white/50">
      <div className="flex items-center gap-3">
        {STATUS_LEGEND.map((s) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ background: s.color }}
            />
            {s.label}
          </span>
        ))}
      </div>
      <span className="hidden sm:inline text-white/20">|</span>
      <div className="flex items-center gap-3">
        {TOP_COMPANIES.map((c) => (
          <span key={c} className="flex items-center gap-1.5 capitalize">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                background: COMPANY_COLORS[c] || COMPANY_COLORS.default,
              }}
            />
            {c}
          </span>
        ))}
      </div>
    </div>
  );
}
