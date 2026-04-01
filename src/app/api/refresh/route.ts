import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { runAllScrapers } from "@/lib/scraper";

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = process.env.REFRESH_TOKEN;

    if (token && authHeader !== `Bearer ${token}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await runAllScrapers();

    return NextResponse.json({
      message: "Data refresh completed",
      ...result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[API] /api/refresh error:", error);
    return NextResponse.json({ error: "Refresh failed" }, { status: 500 });
  }
}
