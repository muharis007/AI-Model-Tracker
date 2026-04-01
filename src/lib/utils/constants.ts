export const APP_NAME = "AI Model Tracker";
export const APP_DESCRIPTION = "A living intelligence dashboard tracking the global AI model landscape.";
export const APP_URL = "https://ai-model-tracker.vercel.app";

export const CACHE_TTL = {
  HUGGINGFACE: 24 * 60 * 60 * 1000,      // 24 hours
  ARXIV: 6 * 60 * 60 * 1000,             // 6 hours
  GITHUB_TRENDING: 12 * 60 * 60 * 1000,  // 12 hours
  WIKIPEDIA: 7 * 24 * 60 * 60 * 1000,    // 7 days
  PAPERS_WITH_CODE: 24 * 60 * 60 * 1000, // 24 hours
} as const;

export const SCRAPER_DELAY_MS = 1500;

export const CACHE_KEYS = {
  HUGGINGFACE: "huggingface-leaderboard",
  ARXIV: "arxiv-papers",
  GITHUB_TRENDING: "github-trending",
  WIKIPEDIA: "wikipedia-llm",
  PAPERS_WITH_CODE: "papers-with-code",
  ENRICHED_MODELS: "enriched-models",
} as const;

export const COMPANY_COLORS: Record<string, string> = {
  openai: "#10a37f",
  anthropic: "#d97706",
  google: "#4285f4",
  meta: "#0668e1",
  mistral: "#ff7000",
  xai: "#a0a0a0",
  cohere: "#39d353",
  deepseek: "#4f46e5",
  alibaba: "#ff6a00",
  "01ai": "#6366f1",
  stability: "#a855f7",
  runway: "#0000ff",
  microsoft: "#00a4ef",
  tii: "#c49b66",
  databricks: "#ff3621",
  amazon: "#ff9900",
  nvidia: "#76b900",
  oracle: "#f80000",
  coreweave: "#14b8a6",
  bytedance: "#00f0ff",
  default: "#8888a0",
};

export const LICENSE_COLORS: Record<string, string> = {
  "open-source": "#22c55e",
  "open-weights": "#86efac",
  "proprietary": "#ef4444",
  "research-only": "#f59e0b",
};
