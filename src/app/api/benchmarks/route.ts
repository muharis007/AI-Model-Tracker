import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getEnrichedModels } from "@/lib/data/enricher";
import { loadBenchmarks } from "@/lib/data/benchmarks";
import type { BenchmarksResponse } from "@/lib/types/api";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const modelIds = searchParams.get("models")?.split(",").filter(Boolean) || [];
    const benchmarkIds = searchParams.get("benchmarks")?.split(",").filter(Boolean) || [];

    const allModels = getEnrichedModels();
    const allBenchmarks = loadBenchmarks();

    // Filter models
    let selectedModels = allModels;
    if (modelIds.length > 0) {
      selectedModels = allModels.filter((m) => modelIds.includes(m.id));
    } else {
      // Default: top 5 models by benchmark coverage
      selectedModels = allModels
        .filter((m) => m.benchmarks.length >= 3)
        .sort((a, b) => {
          const avgA = a.benchmarks.reduce((s, b) => s + b.score, 0) / (a.benchmarks.length || 1);
          const avgB = b.benchmarks.reduce((s, b) => s + b.score, 0) / (b.benchmarks.length || 1);
          return avgB - avgA;
        })
        .slice(0, 5);
    }

    // Filter benchmarks
    let selectedBenchmarks = allBenchmarks;
    if (benchmarkIds.length > 0) {
      selectedBenchmarks = allBenchmarks.filter((b) => benchmarkIds.includes(b.id));
    }

    const comparisons = selectedModels.map((model) => ({
      modelId: model.id,
      modelName: model.name,
      scores: benchmarkIds.length > 0
        ? model.benchmarks.filter((b) => benchmarkIds.includes(b.benchmarkId))
        : model.benchmarks,
    }));

    const response: BenchmarksResponse = {
      comparisons,
      benchmarks: selectedBenchmarks,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[API] /api/benchmarks error:", error);
    return NextResponse.json({ error: "Failed to fetch benchmarks" }, { status: 500 });
  }
}
