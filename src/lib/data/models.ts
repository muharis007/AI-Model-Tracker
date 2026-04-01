import fs from "fs";
import path from "path";
import type { AIModel } from "../types/model";

export function loadSeedModels(): AIModel[] {
  const filePath = path.join(process.cwd(), "data", "seed", "models.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as AIModel[];
}
