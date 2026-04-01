"use client";

import type { LicenseType } from "@/lib/types/model";
import { LICENSE_COLORS } from "@/lib/utils/constants";

interface BadgeProps {
  variant?: "default" | "license" | "modality" | "outline";
  license?: LicenseType;
  children: React.ReactNode;
  className?: string;
}

const licenseLabels: Record<LicenseType, string> = {
  "open-source": "Open Source",
  "open-weights": "Open Weights",
  proprietary: "Proprietary",
  "research-only": "Research Only",
};

export function Badge({ variant = "default", license, children, className = "" }: BadgeProps) {
  if (variant === "license" && license) {
    const color = LICENSE_COLORS[license] || "#6366f1";
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}
        style={{
          backgroundColor: `${color}20`,
          color: color,
          border: `1px solid ${color}40`,
        }}
      >
        {licenseLabels[license]}
      </span>
    );
  }

  if (variant === "outline") {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-border text-secondary ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20 ${className}`}>
      {children}
    </span>
  );
}
