"use client";

import { useInView, useSpring, useTransform, motion } from "framer-motion";
import { useRef, useEffect } from "react";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  className?: string;
}

export function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
  decimals = 0,
  className,
}: AnimatedCounterProps) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const spring = useSpring(0, { damping: 30, stiffness: 100 });
  const display = useTransform(spring, (v) =>
    prefix +
    v
      .toFixed(decimals)
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",") +
    suffix
  );

  useEffect(() => {
    if (isInView) spring.set(target);
  }, [isInView, target, spring]);

  return (
    <motion.span ref={ref} className={className}>
      {display}
    </motion.span>
  );
}
