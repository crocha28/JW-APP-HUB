const dateFmt = new Intl.DateTimeFormat("pt-PT", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

const shortFmt = new Intl.DateTimeFormat("pt-PT", {
  day: "2-digit",
  month: "short",
});

const weekdayFmt = new Intl.DateTimeFormat("pt-PT", { weekday: "short" });

export function formatDate(iso: string): string {
  return dateFmt.format(new Date(iso));
}

export function formatShort(iso: string): string {
  return shortFmt.format(new Date(iso));
}

export function formatWeekday(iso: string): string {
  return weekdayFmt.format(new Date(iso));
}

export function dayNumber(iso: string): string {
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit" });
}

/** Texto relativo amigável: "Hoje", "Amanhã", "Em 3 dias", "Há 2 dias". */
export function relativeDay(iso: string): string {
  const now = new Date();
  const target = new Date(iso);
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const b = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const diff = Math.round((+b - +a) / 86400000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Amanhã";
  if (diff === -1) return "Ontem";
  if (diff > 1 && diff < 7) return `Em ${diff} dias`;
  if (diff < -1) return `Há ${Math.abs(diff)} dias`;
  return shortFmt.format(target);
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
