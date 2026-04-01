"use client";

import { useState, useCallback, useMemo } from "react";
import type { LicenseType, Modality } from "@/lib/types/model";

export interface FilterState {
  search: string;
  company: string;
  license: LicenseType | "";
  modality: Modality | "";
  sort: string;
  order: "asc" | "desc";
}

export function useFilters() {
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    company: "",
    license: "",
    modality: "",
    sort: "releaseDate",
    order: "desc",
  });

  const setSearch = useCallback((search: string) => {
    setFilters((prev) => ({ ...prev, search }));
  }, []);

  const setCompany = useCallback((company: string) => {
    setFilters((prev) => ({ ...prev, company }));
  }, []);

  const setLicense = useCallback((license: LicenseType | "") => {
    setFilters((prev) => ({ ...prev, license }));
  }, []);

  const setModality = useCallback((modality: Modality | "") => {
    setFilters((prev) => ({ ...prev, modality }));
  }, []);

  const setSort = useCallback((sort: string) => {
    setFilters((prev) => ({
      ...prev,
      sort,
      order: prev.sort === sort && prev.order === "desc" ? "asc" : "desc",
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      search: "",
      company: "",
      license: "",
      modality: "",
      sort: "releaseDate",
      order: "desc",
    });
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.company) count++;
    if (filters.license) count++;
    if (filters.modality) count++;
    if (filters.search) count++;
    return count;
  }, [filters]);

  return {
    filters,
    setSearch,
    setCompany,
    setLicense,
    setModality,
    setSort,
    resetFilters,
    activeFilterCount,
  };
}
