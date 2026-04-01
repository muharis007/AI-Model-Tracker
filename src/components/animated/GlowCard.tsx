"use client";

import { ReactNode } from "react";

interface GlowCardProps {
  children: ReactNode;
  className?: string;
}

export function GlowCard({ children, className = "" }: GlowCardProps) {
  return (
    <div
      className={`glow-card-wrapper group relative rounded-xl p-[1px] ${className}`}
    >
      <div className="absolute inset-0 rounded-xl bg-[conic-gradient(from_var(--glow-angle),#6366f1,#22d3ee,#6366f1)] opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-glow-spin" />
      <div className="relative rounded-xl bg-surface backdrop-blur-sm p-6 h-full">
        {children}
      </div>
    </div>
  );
}
