"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { useModels } from "@/hooks/useModels";
import { useBenchmarks } from "@/hooks/useBenchmarks";
import { useFilters } from "@/hooks/useFilters";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Sidebar } from "@/components/layout/Sidebar";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { ModelTable } from "@/components/dashboard/ModelTable";
import { ModelCard } from "@/components/dashboard/ModelCard";
import { BenchmarkChart } from "@/components/dashboard/BenchmarkChart";
import { TimelineView } from "@/components/dashboard/TimelineView";
import { CompanyBreakdown } from "@/components/dashboard/CompanyBreakdown";
import { OpenVsClosed } from "@/components/dashboard/OpenVsClosed";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { SearchBar } from "@/components/ui/SearchBar";
import { SkeletonTable } from "@/components/ui/Skeleton";
import { ScrollReveal } from "@/components/animated/ScrollReveal";
import { StaggerChildren, staggerItem } from "@/components/animated/StaggerChildren";
import { TiltCard } from "@/components/animated/TiltCard";
import { LayoutGrid, Table, Filter } from "lucide-react";
import { motion } from "framer-motion";

const HeroSection = dynamic(
  () => import("@/components/hero/HeroSection").then((m) => ({ default: m.HeroSection })),
  { ssr: false }
);
const WorldMap = dynamic(
  () => import("@/components/map/WorldMap").then((m) => ({ default: m.WorldMap })),
  { ssr: false }
);

export default function Home() {
  const {
    filters,
    setSearch,
    setCompany,
    setLicense,
    setModality,
    setSort,
    resetFilters,
    activeFilterCount,
  } = useFilters();

  const { models, isLoading, total } = useModels({
    company: filters.company || undefined,
    license: filters.license || undefined,
    modality: filters.modality || undefined,
    search: filters.search || undefined,
    sort: filters.sort,
    order: filters.order,
  });

  const topModelIds = useMemo(
    () => models.slice(0, 5).map((m) => m.id),
    [models]
  );

  const { comparisons, benchmarks, isLoading: benchLoading } = useBenchmarks({
    models: topModelIds.length ? topModelIds : undefined,
  });

  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const companies = useMemo(() => {
    const unique = Array.from(new Set(models.map((m) => m.company)));
    return unique.map((c) => ({ id: c, name: c }));
  }, [models]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* ── Hero ── */}
      <HeroSection />

      <Header />

      {/* ── World Map ── */}
      <WorldMap />

      <div className="flex flex-1">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          filters={filters}
          setCompany={setCompany}
          setLicense={setLicense}
          setModality={setModality}
          resetFilters={resetFilters}
          activeFilterCount={activeFilterCount}
          companies={companies}
        />

        <main className="flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
            {/* Stats */}
            <ScrollReveal>
              <StatsBar />
            </ScrollReveal>

            {/* Search & Controls */}
            <ScrollReveal delay={0.1}>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex-1 w-full sm:max-w-md">
                  <SearchBar value={filters.search} onChange={setSearch} />
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="sm:hidden flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-surface text-secondary hover:text-primary transition-colors"
                  >
                    <Filter size={16} />
                    Filters
                    {activeFilterCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 text-xs bg-accent/20 text-accent rounded-full">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                  <div className="flex items-center gap-1 bg-surface border border-border rounded-lg p-1">
                    <button
                      onClick={() => setViewMode("table")}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === "table"
                          ? "bg-accent/20 text-accent"
                          : "text-secondary hover:text-primary"
                      }`}
                      aria-label="Table view"
                    >
                      <Table size={16} />
                    </button>
                    <button
                      onClick={() => setViewMode("cards")}
                      className={`p-2 rounded-md transition-colors ${
                        viewMode === "cards"
                          ? "bg-accent/20 text-accent"
                          : "text-secondary hover:text-primary"
                      }`}
                      aria-label="Card view"
                    >
                      <LayoutGrid size={16} />
                    </button>
                  </div>
                  <span className="text-sm text-secondary">
                    {total} model{total !== 1 ? "s" : ""}
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Models List */}
            <ScrollReveal delay={0.15}>
              {isLoading ? (
                <SkeletonTable />
              ) : viewMode === "table" ? (
                <ModelTable
                  models={models}
                  sort={filters.sort}
                  order={filters.order}
                  onSort={setSort}
                />
              ) : (
                <StaggerChildren className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {models.map((model, i) => (
                    <motion.div key={model.id} variants={staggerItem}>
                      <TiltCard>
                        <ModelCard model={model} index={i} />
                      </TiltCard>
                    </motion.div>
                  ))}
                </StaggerChildren>
              )}
            </ScrollReveal>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScrollReveal direction="left">
                <BenchmarkChart
                  data={
                    comparisons.length
                      ? { comparisons, benchmarks }
                      : null
                  }
                  isLoading={benchLoading}
                />
              </ScrollReveal>
              <ScrollReveal direction="right">
                <CompanyBreakdown
                  models={models}
                  isLoading={isLoading}
                  onCompanyClick={setCompany}
                />
              </ScrollReveal>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScrollReveal direction="left" delay={0.1}>
                <OpenVsClosed models={models} isLoading={isLoading} />
              </ScrollReveal>
              <ScrollReveal direction="right" delay={0.1}>
                <TrendChart models={models} isLoading={isLoading} />
              </ScrollReveal>
            </div>

            {/* Timeline */}
            <ScrollReveal>
              <TimelineView models={models} isLoading={isLoading} />
            </ScrollReveal>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
}
