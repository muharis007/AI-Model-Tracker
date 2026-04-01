import fs from "fs";
import path from "path";
import type { Benchmark } from "../types/benchmark";

export function loadBenchmarks(): Benchmark[] {
  const filePath = path.join(process.cwd(), "data", "seed", "benchmarks.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Benchmark[];
}
