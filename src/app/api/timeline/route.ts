import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getEnrichedModels } from "@/lib/data/enricher";
import type { TimelineResponse } from "@/lib/types/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const company = searchParams.get("company");

    let models = getEnrichedModels();

    if (company) {
      models = models.filter((m) => m.company === company);
    }

    if (from) {
      const fromDate = new Date(from).getTime();
      models = models.filter((m) => new Date(m.releaseDate).getTime() >= fromDate);
    }

    if (to) {
      const toDate = new Date(to).getTime();
      models = models.filter((m) => new Date(m.releaseDate).getTime() <= toDate);
    }

    models.sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());

    const response: TimelineResponse = {
      events: models.map((model) => ({
        model,
        type: "release" as const,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] /api/timeline error:", error);
    return NextResponse.json({ error: "Failed to fetch timeline" }, { status: 500 });
  }
}
