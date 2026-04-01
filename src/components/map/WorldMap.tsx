"use client";

import { useState, useCallback, useMemo } from "react";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  Line,
} from "react-simple-maps";
import { useDataCenters } from "@/hooks/useDataCenters";
import { COMPANY_COLORS } from "@/lib/utils/constants";
import type { DataCenter } from "@/lib/types/datacenter";
import { MapTooltip } from "./MapTooltip";
import { MapLegend } from "./MapLegend";
import { ScrollReveal } from "@/components/animated/ScrollReveal";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const REGIONS = ["All", "North America", "Europe", "Asia", "Middle East"];

function statusColor(status: DataCenter["status"]) {
  return status === "operational"
    ? "#22c55e"
    : status === "under-construction"
    ? "#f59e0b"
    : "#60a5fa";
}

export function WorldMap() {
  const [activeRegion, setActiveRegion] = useState("All");
  const { dataCenters, arcs } = useDataCenters(
    activeRegion !== "All" ? { region: activeRegion } : {}
  );
  const [hovered, setHovered] = useState<{
    dc: DataCenter;
    x: number;
    y: number;
  } | null>(null);

  const handleMouseEnter = useCallback(
    (dc: DataCenter, e: React.MouseEvent) => {
      setHovered({ dc, x: e.clientX, y: e.clientY });
    },
    []
  );
  const handleMouseLeave = useCallback(() => setHovered(null), []);

  const filteredArcs = useMemo(
    () =>
      arcs.map((a) => ({
        ...a,
        color: COMPANY_COLORS[a.company] || COMPANY_COLORS.default,
      })),
    [arcs]
  );

  return (
    <ScrollReveal>
      <section className="relative py-16 px-4 bg-surface/50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
            Global AI Infrastructure
          </h2>
          <p className="text-foreground/50 text-sm mb-6">
            {dataCenters.length} data centers worldwide
          </p>

          {/* Region filter */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {REGIONS.map((r) => (
              <button
                key={r}
                onClick={() => setActiveRegion(r)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeRegion === r
                    ? "bg-primary text-white"
                    : "bg-surface text-foreground/60 hover:bg-surface-hover"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Map */}
          <div className="relative aspect-[2/1] bg-[#0d0d14] rounded-xl border border-white/5 overflow-hidden">
            <ComposableMap
              projectionConfig={{ scale: 150, center: [10, 20] }}
              className="w-full h-full"
            >
              <Geographies geography={GEO_URL}>
                {({ geographies }) =>
                  geographies.map((geo) => (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill="#1a1a2e"
                      stroke="#2a2a3e"
                      strokeWidth={0.5}
                      style={{
                        default: { outline: "none" },
                        hover: { outline: "none", fill: "#222240" },
                        pressed: { outline: "none" },
                      }}
                    />
                  ))
                }
              </Geographies>

              {/* Arcs */}
              {filteredArcs.map((a, i) => (
                <Line
                  key={`arc-${i}`}
                  from={[a.startLng, a.startLat]}
                  to={[a.endLng, a.endLat]}
                  stroke={a.color}
                  strokeWidth={0.8}
                  strokeOpacity={0.3}
                  strokeLinecap="round"
                />
              ))}

              {/* DC Markers */}
              {dataCenters.map((dc) => (
                <Marker
                  key={dc.id}
                  coordinates={[dc.lng, dc.lat]}
                  onMouseEnter={(e) =>
                    handleMouseEnter(dc, e as unknown as React.MouseEvent)
                  }
                  onMouseLeave={handleMouseLeave}
                >
                  <circle
                    r={4}
                    fill={
                      COMPANY_COLORS[dc.company] || COMPANY_COLORS.default
                    }
                    stroke={statusColor(dc.status)}
                    strokeWidth={1.5}
                    opacity={0.85}
                    className="cursor-pointer"
                  />
                  {dc.status === "operational" && (
                    <circle
                      r={7}
                      fill="none"
                      stroke={statusColor(dc.status)}
                      strokeWidth={0.5}
                      opacity={0.3}
                    />
                  )}
                </Marker>
              ))}
            </ComposableMap>
          </div>

          <div className="mt-4">
            <MapLegend />
          </div>

          <MapTooltip
            dc={hovered?.dc || null}
            x={hovered?.x || 0}
            y={hovered?.y || 0}
          />
        </div>
      </section>
    </ScrollReveal>
  );
}
