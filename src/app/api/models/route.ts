import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getEnrichedModels } from "@/lib/data/enricher";
import { getCacheTimestamp } from "@/lib/cache";
import { CACHE_KEYS } from "@/lib/utils/constants";
import type { ModelsResponse } from "@/lib/types/api";
import type { LicenseType, Modality } from "@/lib/types/model";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const company = searchParams.get("company");
    const license = searchParams.get("license") as LicenseType | null;
    const sort = searchParams.get("sort") || "releaseDate";
    const order = searchParams.get("order") || "desc";
    const search = searchParams.get("search");
    const modality = searchParams.get("modality") as Modality | null;

    let models = getEnrichedModels();

    // Filter by company
    if (company) {
      models = models.filter((m) => m.company === company);
    }

    // Filter by license
    if (license) {
      models = models.filter((m) => m.license === license);
    }

    // Filter by modality
    if (modality) {
      models = models.filter((m) => m.modality.includes(modality));
    }

    // Search
    if (search) {
      const query = search.toLowerCase();
      models = models.filter(
        (m) =>
          m.name.toLowerCase().includes(query) ||
          m.company.toLowerCase().includes(query) ||
          m.description.toLowerCase().includes(query) ||
          m.tags.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Sort
    models.sort((a, b) => {
      let comparison = 0;
      switch (sort) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "releaseDate":
          comparison = new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime();
          break;
        case "parameterCount":
          comparison = (a.parameterCount || 0) - (b.parameterCount || 0);
          break;
        case "contextWindow":
          comparison = (a.contextWindow || 0) - (b.contextWindow || 0);
          break;
        default:
          comparison = new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime();
      }
      return order === "desc" ? -comparison : comparison;
    });

    const timestamp = getCacheTimestamp(CACHE_KEYS.ENRICHED_MODELS);
    const response: ModelsResponse = {
      models,
      total: models.length,
      lastUpdated: timestamp ? new Date(timestamp).toISOString() : new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] /api/models error:", error);
    return NextResponse.json({ error: "Failed to fetch models" }, { status: 500 });
  }
}
