"use client";

import { X } from "lucide-react";

interface FilterChipProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  onRemove?: () => void;
}

export function FilterChip({ label, active = false, onClick, onRemove }: FilterChipProps) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 ${
        active
          ? "bg-accent/20 text-accent border border-accent/40"
          : "bg-surface border border-border text-secondary hover:bg-surface-hover hover:text-primary"
      }`}
    >
      {label}
      {active && onRemove && (
        <X
          className="w-3 h-3 cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
        />
      )}
    </button>
  );
}
