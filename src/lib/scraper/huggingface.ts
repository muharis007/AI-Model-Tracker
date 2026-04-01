import * as cheerio from "cheerio";
import { readCacheWithExpired, writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL } from "../utils/constants";

export interface HuggingFaceModel {
  name: string;
  scores: Record<string, number>;
  parameterCount?: string;
  license?: string;
}

export async function scrapeHuggingFace(): Promise<HuggingFaceModel[]> {
  const cacheKey = CACHE_KEYS.HUGGINGFACE;
  console.log(`[HuggingFace] Starting scrape...`);

  try {
    // The HF leaderboard is a Gradio app, so we try the API endpoint
    const response = await fetch(
      "https://huggingface.co/api/spaces/HuggingFaceH4/open_llm_leaderboard",
      {
        headers: {
          "User-Agent": "AI-Model-Tracker/1.0 (research project)",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      throw new Error(`HuggingFace API returned ${response.status}`);
    }

    // Try alternate approach: scrape datasets endpoint
    const datasetResponse = await fetch(
      "https://huggingface.co/api/datasets/open-llm-leaderboard/results?limit=50",
      {
        headers: {
          "User-Agent": "AI-Model-Tracker/1.0 (research project)",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (datasetResponse.ok) {
      const data = await datasetResponse.json();
      if (Array.isArray(data) && data.length > 0) {
        const models: HuggingFaceModel[] = data.slice(0, 50).map((entry: Record<string, unknown>) => ({
          name: String(entry.id || entry.name || "unknown"),
          scores: {},
          license: typeof entry.license === "string" ? entry.license : undefined,
        }));

        writeCache(cacheKey, models, CACHE_TTL.HUGGINGFACE, "huggingface");
        console.log(`[HuggingFace] Cached ${models.length} models from API`);
        return models;
      }
    }

    // Fallback: scrape the HTML page
    const htmlResponse = await fetch(
      "https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard",
      {
        headers: {
          "User-Agent": "AI-Model-Tracker/1.0 (research project)",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (htmlResponse.ok) {
      const html = await htmlResponse.text();
      const $ = cheerio.load(html);
      const models: HuggingFaceModel[] = [];

      $("table tbody tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length >= 2) {
          const name = $(cells[0]).text().trim();
          if (name) {
            models.push({ name, scores: {} });
          }
        }
      });

      if (models.length > 0) {
        writeCache(cacheKey, models, CACHE_TTL.HUGGINGFACE, "huggingface");
        console.log(`[HuggingFace] Cached ${models.length} models from HTML`);
        return models;
      }
    }

    throw new Error("No data extracted from any HuggingFace source");
  } catch (error) {
    console.warn(`[HuggingFace] Scrape failed, falling back to cache:`, error instanceof Error ? error.message : error);
    const cached = readCacheWithExpired<HuggingFaceModel[]>(cacheKey);
    return cached || [];
  }
}
