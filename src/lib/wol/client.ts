import { getCachedWeeks, setCachedWeeks } from "./cache";
import type { WolMeetingsResponse, WolWeekMaterial } from "./types";

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function wolRangeFromToday(monthsForward = 4): { from: Date; to: Date } {
  const from = new Date();
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setMonth(to.getMonth() + monthsForward);
  to.setHours(23, 59, 59, 999);
  return { from, to };
}

export async function fetchWolWeeks(
  from: Date,
  to: Date,
): Promise<WolWeekMaterial[]> {
  const cached = getCachedWeeks(from, to);
  if (cached) return cached;

  const qs = new URLSearchParams({
    from: formatDate(from),
    to: formatDate(to),
  });
  const res = await fetch(`/api/wol/meetings?${qs}`);
  if (!res.ok) throw new Error("Falha ao obter matérias da WOL.");
  const data = (await res.json()) as WolMeetingsResponse;
  setCachedWeeks(from, to, data.weeks);
  return data.weeks;
}

let loadPromise: Promise<WolWeekMaterial[]> | null = null;

/** Carrega matérias de hoje até +4 meses (uma vez por sessão). */
export function ensureWolMaterialsLoaded(): Promise<WolWeekMaterial[]> {
  if (!loadPromise) {
    const { from, to } = wolRangeFromToday(4);
    loadPromise = fetchWolWeeks(from, to).catch((err) => {
      loadPromise = null;
      console.warn("WOL:", err);
      return [];
    });
  }
  return loadPromise;
}

export function getLoadedWolWeeks(): WolWeekMaterial[] {
  const { from, to } = wolRangeFromToday(4);
  return getCachedWeeks(from, to) ?? [];
}

export function findWolWeekForDate(dateIso: string): WolWeekMaterial | undefined {
  const t = +new Date(dateIso);
  return getLoadedWolWeeks().find((w) => t >= +new Date(w.start) && t <= +new Date(w.end));
}
