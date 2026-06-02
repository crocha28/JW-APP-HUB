// Agrupa ocorrências de saídas pela definição configurada no workspace.

import { weekdayLabel } from "./congregation";
import type { FieldServiceOuting } from "./congregation";
import type { FieldServiceMeeting } from "./types";

export interface FieldServiceOutingGroup {
  key: string;
  weekday: number;
  time: string;
  location: string;
  label: string;
  meetings: FieldServiceMeeting[];
}

export function groupFieldServiceMeetings(
  meetings: FieldServiceMeeting[],
  outings: FieldServiceOuting[],
): FieldServiceOutingGroup[] {
  if (outings.length > 0) {
    return outings.map((o) => ({
      key: o.id,
      weekday: o.weekday,
      time: o.time,
      location: o.location,
      label: `${weekdayLabel(o.weekday)} · ${o.time} · ${o.location}`,
      meetings: meetings
        .filter((m) => m.outingId === o.id)
        .sort((a, b) => +new Date(a.date) - +new Date(b.date)),
    }));
  }

  const seen = new Map<string, FieldServiceOutingGroup>();
  for (const m of meetings) {
    const key = `${m.location}|${m.time}`;
    let g = seen.get(key);
    if (!g) {
      const d = new Date(m.date);
      g = {
        key,
        weekday: d.getDay(),
        time: m.time,
        location: m.location,
        label: `${weekdayLabel(d.getDay())} · ${m.time} · ${m.location}`,
        meetings: [],
      };
      seen.set(key, g);
    }
    g.meetings.push(m);
  }
  return [...seen.values()].map((g) => ({
    ...g,
    meetings: g.meetings.sort((a, b) => +new Date(a.date) - +new Date(b.date)),
  }));
}
