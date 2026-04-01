"use client";

import { motion, AnimatePresence } from "framer-motion";

interface MorphNumberProps {
  value: number | string;
  className?: string;
}

export function MorphNumber({ value, className }: MorphNumberProps) {
  return (
    <div className={`relative overflow-hidden inline-block ${className}`}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
