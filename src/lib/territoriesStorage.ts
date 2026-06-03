import { fileToDataUrl, formatBytes } from "./discoursesStorage";
import type { Territory } from "./types";

const STORAGE_KEY = "jw-app:territories";
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function territoryPhotoToDataUrl(file: File): Promise<string> {
  if (!IMAGE_TYPES.has(file.type)) {
    throw new Error("Formato inválido. Usa JPEG, PNG, WebP ou GIF.");
  }
  if (file.size > MAX_PHOTO_BYTES) {
    throw new Error(
      `A imagem é demasiado grande (${formatBytes(file.size)}). O limite é ${formatBytes(MAX_PHOTO_BYTES)}.`,
    );
  }
  return fileToDataUrl(file);
}

export function loadTerritories(): Territory[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Territory[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => a.code.localeCompare(b.code, "pt"))
      : [];
  } catch {
    return [];
  }
}

export function saveTerritories(list: Territory[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/** Importa dados de exemplo na primeira utilização. */
export function seedTerritoriesIfEmpty(seed: Territory[]): Territory[] {
  const existing = loadTerritories();
  if (existing.length > 0) return existing;
  const normalized = seed.map((t) => ({
    ...t,
    createdAt: t.createdAt ?? t.assignedAt ?? new Date().toISOString(),
  }));
  saveTerritories(normalized);
  return normalized;
}
