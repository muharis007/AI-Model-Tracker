"use client";

import { X, Filter, RotateCcw } from "lucide-react";
import { FilterChip } from "@/components/ui/FilterChip";
import type { FilterState } from "@/hooks/useFilters";
import type { LicenseType, Modality } from "@/lib/types/model";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  filters: FilterState;
  setCompany: (company: string) => void;
  setLicense: (license: LicenseType | "") => void;
  setModality: (modality: Modality | "") => void;
  resetFilters: () => void;
  activeFilterCount: number;
  companies: { id: string; name: string }[];
}

const licenseOptions: { value: LicenseType; label: string }[] = [
  { value: "open-source", label: "Open Source" },
  { value: "open-weights", label: "Open Weights" },
  { value: "proprietary", label: "Proprietary" },
  { value: "research-only", label: "Research Only" },
];

const modalityOptions: { value: Modality; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "code", label: "Code" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "video", label: "Video" },
];

export function Sidebar({
  isOpen,
  onClose,
  filters,
  setCompany,
  setLicense,
  setModality,
  resetFilters,
  activeFilterCount,
  companies,
}: SidebarProps) {
  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-72 bg-background border-r border-border p-5 overflow-y-auto transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-accent" />
            <h2 className="font-semibold text-primary text-sm">Filters</h2>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-accent/20 text-accent text-[10px] font-bold">
                {activeFilterCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="p-1.5 rounded-md hover:bg-surface-hover transition-colors"
                title="Reset filters"
              >
                <RotateCcw className="w-3.5 h-3.5 text-secondary" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-surface-hover transition-colors lg:hidden"
            >
              <X className="w-4 h-4 text-secondary" />
            </button>
          </div>
        </div>

        {/* Company Filter */}
        <div className="mb-6">
          <h3 className="text-xs font-medium text-secondary uppercase tracking-wider mb-3">
            Company
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {companies.map((company) => (
              <FilterChip
                key={company.id}
                label={company.name}
                active={filters.company === company.id}
                onClick={() => setCompany(filters.company === company.id ? "" : company.id)}
                onRemove={() => setCompany("")}
              />
            ))}
          </div>
        </div>

        {/* License Filter */}
        <div className="mb-6">
          <h3 className="text-xs font-medium text-secondary uppercase tracking-wider mb-3">
            License
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {licenseOptions.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                active={filters.license === option.value}
                onClick={() => setLicense(filters.license === option.value ? "" : option.value)}
                onRemove={() => setLicense("")}
              />
            ))}
          </div>
        </div>

        {/* Modality Filter */}
        <div className="mb-6">
          <h3 className="text-xs font-medium text-secondary uppercase tracking-wider mb-3">
            Modality
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {modalityOptions.map((option) => (
              <FilterChip
                key={option.value}
                label={option.label}
                active={filters.modality === option.value}
                onClick={() => setModality(filters.modality === option.value ? "" : option.value)}
                onRemove={() => setModality("")}
              />
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
