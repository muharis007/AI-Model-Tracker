import fs from "fs";
import path from "path";
import type { Company } from "../types/company";

export function loadCompanies(): Company[] {
  const filePath = path.join(process.cwd(), "data", "seed", "companies.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as Company[];
}
