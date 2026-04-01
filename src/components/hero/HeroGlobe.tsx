"use client";

import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useDataCenters } from "@/hooks/useDataCenters";
import { COMPANY_COLORS } from "@/lib/utils/constants";

const Globe = dynamic(() => import("react-globe.gl"), { ssr: false });

export function HeroGlobe() {
  const globeRef = useRef<{ pointOfView: (pov: { lat: number; lng: number; altitude: number }, ms: number) => void; controls: () => { autoRotate: boolean } } | null>(null);
  const { dataCenters, arcs } = useDataCenters();
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    const update = () =>
      setDimensions({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const pointsData = useMemo(
    () =>
      dataCenters.map((dc) => ({
        lat: dc.lat,
        lng: dc.lng,
        name: dc.name,
        company: dc.company,
        city: dc.city,
        status: dc.status,
        color: COMPANY_COLORS[dc.company] || COMPANY_COLORS.default,
      })),
    [dataCenters]
  );

  const arcsData = useMemo(
    () =>
      arcs.map((a) => ({
        ...a,
        color: COMPANY_COLORS[a.company] || COMPANY_COLORS.default,
      })),
    [arcs]
  );

  const handlePointClick = useCallback(
    (point: { lat: number; lng: number }) => {
      globeRef.current?.pointOfView(
        { lat: point.lat, lng: point.lng, altitude: 1.5 },
        1000
      );
    },
    []
  );

  const pauseAutoRotate = useCallback(() => {
    try {
      const controls = globeRef.current?.controls();
      if (controls) controls.autoRotate = false;
    } catch {}
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => {
      try {
        const controls = globeRef.current?.controls();
        if (controls) controls.autoRotate = true;
      } catch {}
    }, 3000);
  }, []);

  return (
    <div onMouseDown={pauseAutoRotate} onTouchStart={pauseAutoRotate}>
      {/* @ts-expect-error - react-globe.gl types not fully compatible with React 19 */}
      <Globe
        ref={globeRef}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        atmosphereColor="#6366f1"
        atmosphereAltitude={0.25}
        animateIn={true}
        pointsData={pointsData}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointRadius={0.4}
        pointAltitude={0.01}
        onPointClick={handlePointClick}
        arcsData={arcsData}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor="color"
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={2000}
        arcStroke={0.5}
      />
    </div>
  );
}
