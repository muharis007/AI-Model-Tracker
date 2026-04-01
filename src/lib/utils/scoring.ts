import type { AIModel } from "../types/model";

export function calculatePowerScore(model: AIModel): number {
  let score = 0;
  let factors = 0;

  // Benchmark average (weighted heavily)
  if (model.benchmarks.length > 0) {
    const benchmarkAvg =
      model.benchmarks.reduce((sum, b) => sum + b.score, 0) / model.benchmarks.length;
    score += benchmarkAvg * 0.4;
    factors += 0.4;
  }

  // Context window bonus
  if (model.contextWindow) {
    const contextScore = Math.min((Math.log10(model.contextWindow) / 7) * 100, 100);
    score += contextScore * 0.15;
    factors += 0.15;
  }

  // Modality bonus
  const modalityScore = Math.min(model.modality.length * 20, 100);
  score += modalityScore * 0.1;
  factors += 0.1;

  // Recency bonus
  const releaseDate = new Date(model.releaseDate);
  const monthsAgo = (Date.now() - releaseDate.getTime()) / (30 * 24 * 60 * 60 * 1000);
  const recencyScore = Math.max(0, 100 - monthsAgo * 3);
  score += recencyScore * 0.15;
  factors += 0.15;

  // API availability bonus
  if (model.apiAvailable) {
    score += 80 * 0.1;
    factors += 0.1;
  }

  // Open source bonus
  if (model.license === "open-source" || model.license === "open-weights") {
    score += 80 * 0.1;
    factors += 0.1;
  }

  return factors > 0 ? Math.round(score / factors) : 0;
}

export function getTopBenchmarkScore(model: AIModel): { benchmarkId: string; score: number } | null {
  if (model.benchmarks.length === 0) return null;
  return model.benchmarks.reduce((best, current) =>
    current.score > best.score ? current : best
  );
}
