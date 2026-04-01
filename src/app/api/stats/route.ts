import { NextResponse } from "next/server";
import { getEnrichedModels } from "@/lib/data/enricher";
import { getEnrichedCompanies } from "@/lib/data/enricher";
import { getCacheTimestamp } from "@/lib/cache";
import { CACHE_KEYS } from "@/lib/utils/constants";
import type { StatsResponse } from "@/lib/types/api";

export async function GET() {
  try {
    const models = getEnrichedModels();
    const companies = getEnrichedCompanies();

    const openSourceCount = models.filter(
      (m) => m.license === "open-source" || m.license === "open-weights"
    ).length;

    const modelsWithContext = models.filter((m) => m.contextWindow);
    const avgContext =
      modelsWithContext.length > 0
        ? Math.round(
            modelsWithContext.reduce((sum, m) => sum + (m.contextWindow || 0), 0) /
              modelsWithContext.length
          )
        : 0;

    const latestModel = models.sort(
      (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    )[0];

    const timestamp = getCacheTimestamp(CACHE_KEYS.ENRICHED_MODELS);

    const response: StatsResponse = {
      totalModels: models.length,
      totalCompanies: companies.length,
      openSourcePercentage: Math.round((openSourceCount / models.length) * 100),
      latestRelease: latestModel,
      averageContextWindow: avgContext,
      lastRefreshed: timestamp ? new Date(timestamp).toISOString() : new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] /api/stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
