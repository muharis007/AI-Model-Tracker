import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { loadDataCenters } from "@/lib/data/datacenters";
import type { DataCenter } from "@/lib/types/datacenter";

interface Arc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  company: string;
}

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function computeArcs(dataCenters: DataCenter[]): Arc[] {
  const byCompany = new Map<string, DataCenter[]>();
  for (const dc of dataCenters) {
    if (!byCompany.has(dc.company)) byCompany.set(dc.company, []);
    byCompany.get(dc.company)!.push(dc);
  }

  const arcs: Arc[] = [];
  const seen = new Set<string>();

  for (const [company, centers] of byCompany) {
    if (centers.length < 2) continue;
    for (const dc of centers) {
      const distances = centers
        .filter((o) => o.id !== dc.id)
        .map((o) => ({ dc: o, dist: haversineDistance(dc.lat, dc.lng, o.lat, o.lng) }))
        .sort((a, b) => a.dist - b.dist);

      for (const nearest of distances.slice(0, 2)) {
        const key = [dc.id, nearest.dc.id].sort().join("-");
        if (seen.has(key)) continue;
        seen.add(key);
        arcs.push({
          startLat: dc.lat,
          startLng: dc.lng,
          endLat: nearest.dc.lat,
          endLng: nearest.dc.lng,
          company,
        });
      }
    }
  }

  return arcs;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const company = searchParams.get("company");
    const region = searchParams.get("region");
    const status = searchParams.get("status");
    const type = searchParams.get("type");

    let dataCenters = loadDataCenters();

    if (company) dataCenters = dataCenters.filter((dc) => dc.company === company);
    if (region) dataCenters = dataCenters.filter((dc) => dc.region === region);
    if (status) dataCenters = dataCenters.filter((dc) => dc.status === status);
    if (type) dataCenters = dataCenters.filter((dc) => dc.type === type);

    const arcs = computeArcs(dataCenters);

    return NextResponse.json({ dataCenters, total: dataCenters.length, arcs });
  } catch (error) {
    console.error("[API] /api/datacenters error:", error);
    return NextResponse.json({ error: "Failed to load data centers" }, { status: 500 });
  }
}
