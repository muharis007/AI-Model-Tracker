import fs from "fs";
import path from "path";
import type { CacheEntry } from "./types";

const CACHE_DIR = path.join(process.cwd(), "data", "cache");

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function getCachePath(key: string): string {
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(CACHE_DIR, `${safeKey}.json`);
}

export function readCache<T>(key: string): T | null {
  try {
    const filePath = getCachePath(key);
    if (!fs.existsSync(filePath)) return null;

    const raw = fs.readFileSync(filePath, "utf-8");
    const entry: CacheEntry<T> = JSON.parse(raw);

    if (Date.now() - entry.timestamp > entry.ttl) {
      return null;
    }

    return entry.data;
  } catch {
    return null;
  }
}

export function readCacheWithExpired<T>(key: string): T | null {
  try {
    const filePath = getCachePath(key);
    if (!fs.existsSync(filePath)) return null;

    const raw = fs.readFileSync(filePath, "utf-8");
    const entry: CacheEntry<T> = JSON.parse(raw);
    return entry.data;
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, data: T, ttl: number, source: string): void {
  try {
    ensureCacheDir();
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      ttl,
      source,
    };
    const filePath = getCachePath(key);
    fs.writeFileSync(filePath, JSON.stringify(entry, null, 2), "utf-8");
  } catch (error) {
    console.error(`[Cache] Failed to write cache for key: ${key}`, error);
  }
}

export function isCacheValid(key: string): boolean {
  try {
    const filePath = getCachePath(key);
    if (!fs.existsSync(filePath)) return false;

    const raw = fs.readFileSync(filePath, "utf-8");
    const entry: CacheEntry<unknown> = JSON.parse(raw);
    return Date.now() - entry.timestamp <= entry.ttl;
  } catch {
    return false;
  }
}

export function clearCache(): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) return;
    const files = fs.readdirSync(CACHE_DIR);
    for (const file of files) {
      if (file.endsWith(".json")) {
        fs.unlinkSync(path.join(CACHE_DIR, file));
      }
    }
    console.log("[Cache] Cache cleared");
  } catch (error) {
    console.error("[Cache] Failed to clear cache", error);
  }
}

export function getCacheTimestamp(key: string): number | null {
  try {
    const filePath = getCachePath(key);
    if (!fs.existsSync(filePath)) return null;

    const raw = fs.readFileSync(filePath, "utf-8");
    const entry: CacheEntry<unknown> = JSON.parse(raw);
    return entry.timestamp;
  } catch {
    return null;
  }
}
