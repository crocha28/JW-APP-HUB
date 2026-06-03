import type { PublicDiscourse } from "@/admin/adminTypes";

const STORAGE_KEY = "jw-app:public-discourses";
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function loadDiscourses(): PublicDiscourse[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PublicDiscourse[];
    return Array.isArray(parsed)
      ? parsed.sort((a, b) => a.number - b.number)
      : [];
  } catch {
    return [];
  }
}

export function saveDiscourses(list: PublicDiscourse[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export async function fileToDataUrl(file: File): Promise<string> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error(
      `O ficheiro é demasiado grande (${formatBytes(file.size)}). O limite neste modo é ${formatBytes(MAX_FILE_BYTES)}.`,
    );
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Não foi possível ler o ficheiro."));
    reader.readAsDataURL(file);
  });
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Tenta extrair o número do discurso a partir do nome do ficheiro. */
export function parseDiscourseNumberFromFileName(name: string): number | null {
  const base = name.replace(/\.[^.]+$/, "");
  const patterns = [
    /(?:discurso|talk|pt)[-_\s]*(\d{1,3})/i,
    /^(\d{1,3})$/,
    /n[.º°]?\s*(\d{1,3})/i,
    /no[.º°]?\s*(\d{1,3})/i,
  ];
  for (const re of patterns) {
    const m = base.match(re);
    if (m) return Number(m[1]);
  }
  return null;
}
