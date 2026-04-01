import * as cheerio from "cheerio";
import { readCacheWithExpired, writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL } from "../utils/constants";

export interface WikipediaModel {
  name: string;
  company: string;
  releaseDate?: string;
  parameters?: string;
  license?: string;
}

export async function scrapeWikipedia(): Promise<WikipediaModel[]> {
  const cacheKey = CACHE_KEYS.WIKIPEDIA;
  console.log(`[Wikipedia] Starting scrape...`);

  try {
    const response = await fetch(
      "https://en.wikipedia.org/wiki/Large_language_model",
      {
        headers: {
          "User-Agent": "AI-Model-Tracker/1.0 (research project)",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      throw new Error(`Wikipedia returned ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const models: WikipediaModel[] = [];

    // Look for comparison tables
    $("table.wikitable").each((_, table) => {
      const headers: string[] = [];
      $(table)
        .find("tr:first-child th")
        .each((_, th) => {
          headers.push($(th).text().trim().toLowerCase());
        });

      const nameIdx = headers.findIndex((h) => h.includes("name") || h.includes("model"));
      const companyIdx = headers.findIndex((h) => h.includes("company") || h.includes("developer") || h.includes("creator"));
      const dateIdx = headers.findIndex((h) => h.includes("date") || h.includes("release"));
      const paramIdx = headers.findIndex((h) => h.includes("param") || h.includes("size"));
      const licenseIdx = headers.findIndex((h) => h.includes("license") || h.includes("access"));

      if (nameIdx === -1) return;

      $(table)
        .find("tr")
        .slice(1)
        .each((_, row) => {
          const cells = $(row).find("td, th");
          const name = cells.eq(nameIdx).text().trim();
          if (!name) return;

          models.push({
            name,
            company: companyIdx >= 0 ? cells.eq(companyIdx).text().trim() : "",
            releaseDate: dateIdx >= 0 ? cells.eq(dateIdx).text().trim() : undefined,
            parameters: paramIdx >= 0 ? cells.eq(paramIdx).text().trim() : undefined,
            license: licenseIdx >= 0 ? cells.eq(licenseIdx).text().trim() : undefined,
          });
        });
    });

    if (models.length === 0) {
      throw new Error("No models found in Wikipedia tables");
    }

    writeCache(cacheKey, models, CACHE_TTL.WIKIPEDIA, "wikipedia");
    console.log(`[Wikipedia] Cached ${models.length} models`);
    return models;
  } catch (error) {
    console.warn(`[Wikipedia] Scrape failed, falling back to cache:`, error instanceof Error ? error.message : error);
    const cached = readCacheWithExpired<WikipediaModel[]>(cacheKey);
    return cached || [];
  }
}
