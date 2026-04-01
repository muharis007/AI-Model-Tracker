"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { HeroStats } from "./HeroStats";
import { ParticleField } from "./ParticleField";

const HeroGlobe = dynamic(
  () => import("./HeroGlobe").then((mod) => ({ default: mod.HeroGlobe })),
  { ssr: false }
);

const MobileHeroMap = dynamic(
  () =>
    import("@/components/map/WorldMap").then((mod) => ({
      default: mod.WorldMap,
    })),
  { ssr: false }
);

export function HeroSection() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#0a0a0f]">
      <ParticleField className="absolute inset-0 z-0" />

      <div className="absolute inset-0 z-10 flex items-center justify-center">
        {isMobile ? (
          <div className="w-full h-full opacity-60">
            <MobileHeroMap />
          </div>
        ) : (
          <HeroGlobe />
        )}
      </div>

      <div className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center">
        <HeroStats />
      </div>

      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="text-white/50 text-sm tracking-wide">
          Scroll to explore ↓
        </span>
      </motion.div>
    </section>
  );
}
