import { readCacheWithExpired, writeCache } from "../cache";
import { CACHE_KEYS, CACHE_TTL } from "../utils/constants";
import type { ArxivPaper } from "../types/api";

export async function scrapeArxiv(): Promise<ArxivPaper[]> {
  const cacheKey = CACHE_KEYS.ARXIV;
  console.log(`[arXiv] Starting fetch...`);

  try {
    const query = encodeURIComponent("cat:cs.AI OR cat:cs.CL OR cat:cs.LG");
    const url = `http://export.arxiv.org/api/query?search_query=${query}&sortBy=submittedDate&sortOrder=descending&max_results=50`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "AI-Model-Tracker/1.0 (research project)",
      },
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      throw new Error(`arXiv API returned ${response.status}`);
    }

    const xml = await response.text();
    const papers = parseArxivXml(xml);

    if (papers.length === 0) {
      throw new Error("No papers parsed from arXiv response");
    }

    writeCache(cacheKey, papers, CACHE_TTL.ARXIV, "arxiv");
    console.log(`[arXiv] Cached ${papers.length} papers`);
    return papers;
  } catch (error) {
    console.warn(`[arXiv] Fetch failed, falling back to cache:`, error instanceof Error ? error.message : error);
    const cached = readCacheWithExpired<ArxivPaper[]>(cacheKey);
    return cached || [];
  }
}

function parseArxivXml(xml: string): ArxivPaper[] {
  const papers: ArxivPaper[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match;

  while ((match = entryRegex.exec(xml)) !== null) {
    const entry = match[1];

    const id = extractTag(entry, "id")?.replace("http://arxiv.org/abs/", "") || "";
    const title = extractTag(entry, "title")?.replace(/\s+/g, " ").trim() || "";
    const abstract = extractTag(entry, "summary")?.replace(/\s+/g, " ").trim() || "";
    const publishedDate = extractTag(entry, "published") || "";

    const authors: string[] = [];
    const authorRegex = /<author>\s*<name>(.*?)<\/name>/g;
    let authorMatch;
    while ((authorMatch = authorRegex.exec(entry)) !== null) {
      authors.push(authorMatch[1].trim());
    }

    const pdfLinkMatch = entry.match(/<link[^>]+title="pdf"[^>]+href="([^"]+)"/);
    const pdfUrl = pdfLinkMatch ? pdfLinkMatch[1] : `https://arxiv.org/pdf/${id}`;

    if (id && title) {
      papers.push({
        id,
        title,
        authors: authors.slice(0, 5),
        abstract: abstract.slice(0, 300) + (abstract.length > 300 ? "..." : ""),
        publishedDate,
        pdfUrl,
        arxivUrl: `https://arxiv.org/abs/${id}`,
      });
    }
  }

  return papers;
}

function extractTag(xml: string, tag: string): string | null {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`);
  const match = xml.match(regex);
  return match ? match[1] : null;
}
