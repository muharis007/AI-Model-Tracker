import { scrapeHuggingFace } from "./huggingface";
import { scrapeArxiv } from "./arxiv";
import { scrapeGitHubTrending } from "./github-trending";
import { scrapeWikipedia } from "./wikipedia";
import { scrapePapersWithCode } from "./paperswithcode";
import { loadSeedModels } from "../data/models";
import { writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL, SCRAPER_DELAY_MS } from "../utils/constants";
import type { AIModel, LicenseType } from "../types/model";
import type { WikipediaModel } from "./wikipedia";
import type { HuggingFaceModel } from "./huggingface";

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Known company name → ID mapping (case-insensitive matching)
const COMPANY_NAME_MAP: Record<string, string> = {
  openai: "openai",
  "open ai": "openai",
  anthropic: "anthropic",
  google: "google",
  "google deepmind": "google",
  deepmind: "google",
  meta: "meta",
  "meta ai": "meta",
  "meta platforms": "meta",
  facebook: "meta",
  mistral: "mistral",
  "mistral ai": "mistral",
  xai: "xai",
  "x.ai": "xai",
  cohere: "cohere",
  deepseek: "deepseek",
  alibaba: "alibaba",
  "alibaba cloud": "alibaba",
  qwen: "alibaba",
  "01.ai": "01ai",
  "01ai": "01ai",
  "yi": "01ai",
  stability: "stability",
  "stability ai": "stability",
  runway: "runway",
  microsoft: "microsoft",
  tii: "tii",
  "technology innovation institute": "tii",
  databricks: "databricks",
  amazon: "amazon",
  aws: "amazon",
  apple: "apple",
  nvidia: "nvidia",
  samsung: "samsung",
  baidu: "baidu",
  zhipu: "zhipu",
  "zhipu ai": "zhipu",
};

function resolveCompanyId(rawCompany: string): string {
  const lower = rawCompany.toLowerCase().trim();
  if (COMPANY_NAME_MAP[lower]) return COMPANY_NAME_MAP[lower];
  // Try partial match
  for (const [key, id] of Object.entries(COMPANY_NAME_MAP)) {
    if (lower.includes(key) || key.includes(lower)) return id;
  }
  // Slugify as-is for unknown companies
  return lower.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function nameToId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseLicense(raw?: string): LicenseType {
  if (!raw) return "proprietary";
  const lower = raw.toLowerCase();
  if (lower.includes("apache") || lower.includes("mit") || lower.includes("gpl") || lower.includes("open source") || lower.includes("open-source")) return "open-source";
  if (lower.includes("open") && lower.includes("weight")) return "open-weights";
  if (lower.includes("research") || lower.includes("non-commercial") || lower.includes("nc")) return "research-only";
  if (lower.includes("proprietary") || lower.includes("closed")) return "proprietary";
  return "proprietary";
}

function parseParameterCount(raw?: string): number | undefined {
  if (!raw) return undefined;
  const match = raw.match(/([\d.]+)\s*(T|B|M)/i);
  if (!match) return undefined;
  const num = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  if (unit === "T") return num * 1_000_000_000_000;
  if (unit === "B") return num * 1_000_000_000;
  if (unit === "M") return num * 1_000_000;
  return undefined;
}

function parseReleaseDate(raw?: string): string | undefined {
  if (!raw) return undefined;
  // Try to extract a date — Wikipedia dates vary a lot
  const isoMatch = raw.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return isoMatch[0];
  // Try "Month Year" or "Month DD, YYYY"
  const monthMatch = raw.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2},?\s+)?(\d{4})/i);
  if (monthMatch) {
    const months: Record<string, string> = { january: "01", february: "02", march: "03", april: "04", may: "05", june: "06", july: "07", august: "08", september: "09", october: "10", november: "11", december: "12" };
    const m = months[monthMatch[1].toLowerCase()];
    const y = monthMatch[3];
    const d = monthMatch[2] ? monthMatch[2].replace(/,/g, "").trim().padStart(2, "0") : "01";
    return `${y}-${m}-${d}`;
  }
  // Try just a year
  const yearMatch = raw.match(/\b(20\d{2})\b/);
  if (yearMatch) return `${yearMatch[1]}-01-01`;
  return undefined;
}

function wikiModelToAIModel(wiki: WikipediaModel): AIModel | null {
  const companyId = resolveCompanyId(wiki.company);
  if (!companyId || !wiki.name) return null;

  return {
    id: nameToId(wiki.name),
    name: wiki.name,
    company: companyId,
    releaseDate: parseReleaseDate(wiki.releaseDate) || new Date().toISOString().split("T")[0],
    description: `${wiki.name} by ${wiki.company}. Discovered automatically from Wikipedia.`,
    parameterCount: parseParameterCount(wiki.parameters),
    parameterCountLabel: wiki.parameters || undefined,
    license: parseLicense(wiki.license),
    modality: ["text"],
    apiAvailable: false,
    benchmarks: [],
    tags: ["auto-discovered", "wikipedia"],
  };
}

function hfModelToAIModel(hf: HuggingFaceModel): AIModel | null {
  // HF names are like "organization/model-name"
  const parts = hf.name.split("/");
  const modelName = parts.length > 1 ? parts[parts.length - 1] : hf.name;
  const org = parts.length > 1 ? parts[0] : "";
  const companyId = org ? resolveCompanyId(org) : "";

  if (!modelName) return null;

  return {
    id: nameToId(modelName),
    name: modelName,
    company: companyId || "community",
    releaseDate: new Date().toISOString().split("T")[0],
    description: `${modelName}${org ? ` by ${org}` : ""}. Discovered from Hugging Face Open LLM Leaderboard.`,
    parameterCount: parseParameterCount(hf.parameterCount),
    license: parseLicense(hf.license),
    modality: ["text"],
    apiAvailable: false,
    benchmarks: Object.entries(hf.scores).map(([benchmarkId, score]) => ({
      benchmarkId,
      score,
      scoreFormatted: `${score.toFixed(1)}%`,
    })),
    tags: ["auto-discovered", "huggingface"],
  };
}

export async function runAllScrapers(): Promise<{
  success: string[];
  failed: string[];
  newModelsDiscovered: number;
}> {
  const success: string[] = [];
  const failed: string[] = [];

  console.log("=".repeat(60));
  console.log(`[Orchestrator] Starting data refresh at ${new Date().toISOString()}`);
  console.log("=".repeat(60));

  let wikiModels: WikipediaModel[] = [];
  let hfModels: HuggingFaceModel[] = [];

  // 1. Hugging Face
  try {
    hfModels = await scrapeHuggingFace();
    success.push("huggingface");
  } catch (error) {
    console.error("[Orchestrator] HuggingFace scraper failed:", error);
    failed.push("huggingface");
  }
  await delay(SCRAPER_DELAY_MS);

  // 2. arXiv
  try {
    await scrapeArxiv();
    success.push("arxiv");
  } catch (error) {
    console.error("[Orchestrator] arXiv scraper failed:", error);
    failed.push("arxiv");
  }
  await delay(SCRAPER_DELAY_MS);

  // 3. GitHub Trending
  try {
    await scrapeGitHubTrending();
    success.push("github-trending");
  } catch (error) {
    console.error("[Orchestrator] GitHub trending scraper failed:", error);
    failed.push("github-trending");
  }
  await delay(SCRAPER_DELAY_MS);

  // 4. Wikipedia
  try {
    wikiModels = await scrapeWikipedia();
    success.push("wikipedia");
  } catch (error) {
    console.error("[Orchestrator] Wikipedia scraper failed:", error);
    failed.push("wikipedia");
  }
  await delay(SCRAPER_DELAY_MS);

  // 5. Papers With Code
  try {
    await scrapePapersWithCode();
    success.push("paperswithcode");
  } catch (error) {
    console.error("[Orchestrator] Papers With Code scraper failed:", error);
    failed.push("paperswithcode");
  }

  // Enrich seed models + discover new ones from scraped data
  let newModelsDiscovered = 0;
  try {
    const seedModels = loadSeedModels();
    const existingIds = new Set(seedModels.map((m) => m.id));
    const existingNames = new Set(seedModels.map((m) => m.name.toLowerCase()));
    const discovered: AIModel[] = [];

    // Discover from Wikipedia
    for (const wiki of wikiModels) {
      const candidateId = nameToId(wiki.name);
      const nameLower = wiki.name.toLowerCase();
      if (existingIds.has(candidateId) || existingNames.has(nameLower)) continue;
      const model = wikiModelToAIModel(wiki);
      if (model) {
        discovered.push(model);
        existingIds.add(model.id);
        existingNames.add(model.name.toLowerCase());
      }
    }

    // Discover from Hugging Face
    for (const hf of hfModels) {
      const parts = hf.name.split("/");
      const modelName = parts.length > 1 ? parts[parts.length - 1] : hf.name;
      const candidateId = nameToId(modelName);
      const nameLower = modelName.toLowerCase();
      if (existingIds.has(candidateId) || existingNames.has(nameLower)) continue;
      const model = hfModelToAIModel(hf);
      if (model) {
        discovered.push(model);
        existingIds.add(model.id);
        existingNames.add(model.name.toLowerCase());
      }
    }

    newModelsDiscovered = discovered.length;
    const allModels = [...seedModels, ...discovered].map((model) => ({
      ...model,
      tags: [...new Set(model.tags)],
    }));

    writeCache(CACHE_KEYS.ENRICHED_MODELS, allModels, CACHE_TTL.HUGGINGFACE, "orchestrator");
    console.log(`[Orchestrator] Enriched ${seedModels.length} seed models + discovered ${discovered.length} new models (${allModels.length} total)`);

    if (discovered.length > 0) {
      console.log(`[Orchestrator] New models discovered:`);
      for (const m of discovered) {
        console.log(`  - ${m.name} (${m.company}) [${m.tags.join(", ")}]`);
      }
    }
  } catch (error) {
    console.error("[Orchestrator] Failed to enrich models:", error);
  }

  console.log("=".repeat(60));
  console.log(`[Orchestrator] Refresh complete. Success: ${success.length}, Failed: ${failed.length}, New models: ${newModelsDiscovered}`);
  console.log("=".repeat(60));

  return { success, failed, newModelsDiscovered };
}
