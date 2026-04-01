"use client";

import { useEffect, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import type { ISourceOptions } from "@tsparticles/engine";

const options: ISourceOptions = {
  fullScreen: false,
  particles: {
    number: { value: 60, density: { enable: true } },
    color: { value: "#6366f1" },
    opacity: { value: 0.15 },
    size: { value: 1.5 },
    links: {
      enable: true,
      color: "#6366f1",
      opacity: 0.08,
      distance: 150,
    },
    move: { enable: true, speed: 0.3 },
  },
  interactivity: { events: {} },
};

export function ParticleField({ className }: { className?: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine);
    }).then(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <Particles
      id="hero-particles"
      className={className}
      options={options}
    />
  );
}
