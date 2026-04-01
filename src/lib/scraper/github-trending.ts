import * as cheerio from "cheerio";
import { readCacheWithExpired, writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL } from "../utils/constants";
import type { TrendingRepo } from "../types/api";

export async function scrapeGitHubTrending(): Promise<TrendingRepo[]> {
  const cacheKey = CACHE_KEYS.GITHUB_TRENDING;
  console.log(`[GitHub] Starting scrape of trending repos...`);

  try {
    const response = await fetch(
      "https://github.com/trending?since=weekly&spoken_language_code=en",
      {
        headers: {
          "User-Agent": "AI-Model-Tracker/1.0 (research project)",
          Accept: "text/html",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      throw new Error(`GitHub trending returned ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const repos: TrendingRepo[] = [];

    $("article.Box-row").each((_, el) => {
      const nameEl = $(el).find("h2 a");
      const fullName = nameEl.text().replace(/\s+/g, "").trim();
      const parts = fullName.split("/");
      const name = parts[parts.length - 1] || fullName;

      const description = $(el).find("p").text().trim();
      const language = $(el).find("[itemprop='programmingLanguage']").text().trim();

      const starsText = $(el)
        .find("a[href$='/stargazers']")
        .first()
        .text()
        .trim()
        .replace(/,/g, "");
      const stars = parseInt(starsText, 10) || 0;

      const todayStarsText = $(el).find(".float-sm-right, .d-inline-block.float-sm-right").text().trim();
      const todayMatch = todayStarsText.match(/([\d,]+)\s+stars?\s+(?:today|this week)/i);
      const starsToday = todayMatch ? parseInt(todayMatch[1].replace(/,/g, ""), 10) : 0;

      const aiKeywords = ["ai", "ml", "llm", "transformer", "neural", "deep-learning", "machine-learning", "gpt", "model", "diffusion", "nlp", "language-model"];
      const isAI = aiKeywords.some(
        (kw) =>
          name.toLowerCase().includes(kw) ||
          description.toLowerCase().includes(kw) ||
          language.toLowerCase() === "python" ||
          language.toLowerCase() === "jupyter notebook"
      );

      if (fullName && isAI) {
        repos.push({
          name,
          fullName,
          description: description.slice(0, 200),
          stars,
          starsToday,
          language: language || "Unknown",
          url: `https://github.com/${fullName}`,
        });
      }
    });

    const topRepos = repos.slice(0, 15);

    if (topRepos.length === 0) {
      throw new Error("No AI repos found in GitHub trending");
    }

    writeCache(cacheKey, topRepos, CACHE_TTL.GITHUB_TRENDING, "github-trending");
    console.log(`[GitHub] Cached ${topRepos.length} trending repos`);
    return topRepos;
  } catch (error) {
    console.warn(`[GitHub] Scrape failed, falling back to cache:`, error instanceof Error ? error.message : error);
    const cached = readCacheWithExpired<TrendingRepo[]>(cacheKey);
    return cached || [];
  }
}
