import type { AIModel } from "./model";
import type { Benchmark, BenchmarkCategory } from "./benchmark";
import type { Company } from "./company";
import type { BenchmarkScore } from "./model";

export interface ModelsResponse {
  models: AIModel[];
  total: number;
  lastUpdated: string;
}

export interface BenchmarksResponse {
  comparisons: {
    modelId: string;
    modelName: string;
    scores: BenchmarkScore[];
  }[];
  benchmarks: Benchmark[];
}

export interface TimelineEvent {
  model: AIModel;
  type: "release" | "update";
}

export interface TimelineResponse {
  events: TimelineEvent[];
}

export interface StatsResponse {
  totalModels: number;
  totalCompanies: number;
  openSourcePercentage: number;
  latestRelease: AIModel;
  averageContextWindow: number;
  lastRefreshed: string;
}

export interface ArxivPaper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  publishedDate: string;
  pdfUrl: string;
  arxivUrl: string;
}

export interface TrendingRepo {
  name: string;
  fullName: string;
  description: string;
  stars: number;
  starsToday: number;
  language: string;
  url: string;
}

export type { AIModel, Benchmark, BenchmarkCategory, BenchmarkScore, Company };
