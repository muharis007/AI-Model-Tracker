export interface BenchmarkScore {
  benchmarkId: string;
  score: number;
  scoreFormatted: string;
  date?: string;
  source?: string;
}

export type LicenseType = "proprietary" | "open-source" | "open-weights" | "research-only";
export type Modality = "text" | "image" | "audio" | "video" | "code";
export type PricingTier = "free" | "freemium" | "paid" | "enterprise";

export interface AIModel {
  id: string;
  name: string;
  company: string;
  releaseDate: string;
  description: string;
  parameterCount?: number;
  parameterCountLabel?: string;
  contextWindow?: number;
  license: LicenseType;
  licenseDetail?: string;
  modality: Modality[];
  apiAvailable: boolean;
  pricingTier?: PricingTier;
  benchmarks: BenchmarkScore[];
  sourceUrl?: string;
  paperUrl?: string;
  githubUrl?: string;
  tags: string[];
}
