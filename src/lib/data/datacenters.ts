import fs from "fs";
import path from "path";
import type { DataCenter } from "../types/datacenter";

export function loadDataCenters(): DataCenter[] {
  const filePath = path.join(process.cwd(), "data", "seed", "datacenters.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as DataCenter[];
}
