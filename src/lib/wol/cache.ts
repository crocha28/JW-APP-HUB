import type { WolMeetingsResponse, WolWeekMaterial } from "./types";

const CACHE_KEY = "jw-app:wol-meetings";
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

let memory: WolWeekMaterial[] | null = null;
let memoryKey = "";

function rangeKey(from: Date, to: Date): string {
  return `${from.toISOString().slice(0, 10)}_${to.toISOString().slice(0, 10)}`;
}

function readStorage(key: string): WolMeetingsResponse | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WolMeetingsResponse & { key?: string; cachedAt?: number };
    if (parsed.key !== key) return null;
    if (!parsed.cachedAt || Date.now() - parsed.cachedAt > CACHE_TTL_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStorage(key: string, weeks: WolWeekMaterial[]) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ key, weeks, fetchedAt: new Date().toISOString(), cachedAt: Date.now() }),
    );
  } catch {
    /* quota */
  }
}

export function getCachedWeeks(from: Date, to: Date): WolWeekMaterial[] | null {
  const key = rangeKey(from, to);
  if (memory && memoryKey === key) return memory;
  const stored = readStorage(key);
  if (stored) {
    memory = stored.weeks;
    memoryKey = key;
    return stored.weeks;
  }
  return null;
}

export function setCachedWeeks(from: Date, to: Date, weeks: WolWeekMaterial[]) {
  const key = rangeKey(from, to);
  memory = weeks;
  memoryKey = key;
  writeStorage(key, weeks);
}

export function clearWolCache() {
  memory = null;
  memoryKey = "";
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    /* ignore */
  }
}
