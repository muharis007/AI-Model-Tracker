export type BenchmarkCategory = "knowledge" | "reasoning" | "coding" | "math" | "language" | "multimodal" | "conversation" | "factuality" | "commonsense";

export interface Benchmark {
  id: string;
  name: string;
  fullName: string;
  category: BenchmarkCategory;
  description: string;
  maxScore: number;
  higherIsBetter: boolean;
}
