"use client";

import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/animated/AnimatedCounter";

const stats = [
  { label: "AI Models", value: 52, suffix: "+" },
  { label: "Companies", value: 15, suffix: "+" },
  { label: "Data Centers", value: 40, suffix: "+" },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { delayChildren: 0.8, staggerChildren: 0.15 },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function HeroStats() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-col items-center gap-8 select-none"
    >
      <motion.h1
        variants={item}
        className="text-4xl sm:text-5xl md:text-6xl font-bold text-white text-center tracking-tight"
        style={{ textShadow: "0 2px 20px rgba(0,0,0,0.5)" }}
      >
        AI Model Tracker
      </motion.h1>
      <motion.p
        variants={item}
        className="text-base sm:text-lg text-white/60 text-center max-w-md"
        style={{ textShadow: "0 1px 10px rgba(0,0,0,0.5)" }}
      >
        Tracking the global AI model landscape in real-time
      </motion.p>
      <motion.div variants={item} className="flex gap-8 sm:gap-12">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col items-center">
            <AnimatedCounter
              target={s.value}
              suffix={s.suffix}
              className="text-3xl sm:text-4xl font-bold text-white font-mono"
            />
            <span className="text-xs sm:text-sm text-white/50 mt-1">
              {s.label}
            </span>
          </div>
        ))}
      </motion.div>
    </motion.div>
  );
}
