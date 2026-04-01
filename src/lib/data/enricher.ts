import { loadSeedModels } from "./models";
import { loadCompanies } from "./companies";
import { readCache, readCacheWithExpired } from "../cache";
import { CACHE_KEYS } from "../utils/constants";
import type { AIModel } from "../types/model";
import type { Company } from "../types/company";

export function getEnrichedModels(): AIModel[] {
  // Try cache first
  const cached = readCache<AIModel[]>(CACHE_KEYS.ENRICHED_MODELS);
  if (cached) return cached;

  // Try expired cache as fallback
  const expiredCache = readCacheWithExpired<AIModel[]>(CACHE_KEYS.ENRICHED_MODELS);
  if (expiredCache) return expiredCache;

  // Fall back to seed data
  return loadSeedModels();
}

export function getEnrichedCompanies(): Company[] {
  const companies = loadCompanies();
  const models = getEnrichedModels();

  return companies.map((company) => {
    const companyModels = models.filter((m) => m.company === company.id);
    const latestModel = companyModels.sort(
      (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
    )[0];

    return {
      ...company,
      modelCount: companyModels.length,
      latestModel: latestModel?.name,
    };
  });
}
