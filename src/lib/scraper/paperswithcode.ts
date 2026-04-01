import * as cheerio from "cheerio";
import { readCacheWithExpired, writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL } from "../utils/constants";

interface SOTAEntry {
  benchmark: string;
  model: string;
  score: string;
  paperUrl?: string;
}

export async function scrapePapersWithCode(): Promise<SOTAEntry[]> {
  const cacheKey = CACHE_KEYS.PAPERS_WITH_CODE;
  console.log(`[PapersWithCode] Starting scrape...`);

  const benchmarkPages = [
    { name: "MMLU", url: "https://paperswithcode.com/sota/multi-task-language-understanding-on-mmlu" },
    { name: "HumanEval", url: "https://paperswithcode.com/sota/code-generation-on-humaneval" },
    { name: "GSM8K", url: "https://paperswithcode.com/sota/arithmetic-reasoning-on-gsm8k" },
    { name: "HellaSwag", url: "https://paperswithcode.com/sota/sentence-completion-on-hellaswag" },
    { name: "ARC-Challenge", url: "https://paperswithcode.com/sota/common-sense-reasoning-on-arc-challenge" },
  ];

  const allEntries: SOTAEntry[] = [];

  try {
    for (const { name, url } of benchmarkPages) {
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent": "AI-Model-Tracker/1.0 (research project)",
            Accept: "text/html",
          },
          signal: AbortSignal.timeout(15000),
        });

        if (!response.ok) {
          console.warn(`[PapersWithCode] ${name}: HTTP ${response.status}`);
          continue;
        }

        const html = await response.text();
        const $ = cheerio.load(html);

        $("table tbody tr").slice(0, 5).each((_, row) => {
          const cells = $(row).find("td");
          const model = $(cells[1] || cells[0]).text().trim();
          const score = $(cells[cells.length - 1]).text().trim();
          const link = $(cells[1] || cells[0]).find("a").attr("href");

          if (model && score) {
            allEntries.push({
              benchmark: name,
              model,
              score,
              paperUrl: link ? `https://paperswithcode.com${link}` : undefined,
            });
          }
        });

        // Rate limiting delay
        await new Promise((resolve) => setTimeout(resolve, 1500));
      } catch (innerError) {
        console.warn(`[PapersWithCode] Failed to scrape ${name}:`, innerError instanceof Error ? innerError.message : innerError);
      }
    }

    if (allEntries.length === 0) {
      throw new Error("No SOTA entries extracted");
    }

    writeCache(cacheKey, allEntries, CACHE_TTL.PAPERS_WITH_CODE, "paperswithcode");
    console.log(`[PapersWithCode] Cached ${allEntries.length} SOTA entries`);
    return allEntries;
  } catch (error) {
    console.warn(`[PapersWithCode] Scrape failed, falling back to cache:`, error instanceof Error ? error.message : error);
    const cached = readCacheWithExpired<SOTAEntry[]>(cacheKey);
    return cached || [];
  }
}
