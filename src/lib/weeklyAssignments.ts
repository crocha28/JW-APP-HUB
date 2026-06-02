// Agrega designações por semana (reuniões + partes avulsas).

import { getMeetingAssignments, type PartAssignment } from "./meetingAssignments";
import { buildMeetingProgram } from "./meetingProgram";
import { capitalize, formatShort, formatWeekday } from "./format";
import type { Assignment, Meeting, MeetingType } from "./types";

export interface WeeklyAssignmentRow {
  id: string;
  date: string;
  time?: string;
  publisher: string;
  helper?: string;
  part: string;
  section: string;
  theme?: string;
  meetingType: MeetingType;
  source: "reuniao" | "parte";
}

export interface WeekBlock {
  key: string;
  label: string;
  midweek: WeeklyAssignmentRow[];
  weekend: WeeklyAssignmentRow[];
}

/** Segunda-feira da semana que contém a data. */
export function weekStartMonday(iso: string): Date {
  const d = new Date(iso);
  const day = d.getDay();
  const offset = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + offset);
  d.setHours(0, 0, 0, 0);
  return d;
}

function weekLabel(start: Date): string {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  return `Semana de ${formatShort(start.toISOString())} a ${formatShort(end.toISOString())}`;
}

export function weekKeyFromDate(date: Date): string {
  return weekStartMonday(date.toISOString()).toISOString().slice(0, 10);
}

/** Reuniões (ou outros eventos) cuja data cai na semana que começa em `weekStart`. */
export function filterByWeek<T extends { date: string }>(
  items: T[],
  weekStart: Date,
): T[] {
  const key = weekKeyFromDate(weekStart);
  return items.filter((item) => weekKeyFromDate(new Date(item.date)) === key);
}

export function addWeeks(start: Date, weeks: number): Date {
  const d = new Date(start);
  d.setDate(d.getDate() + weeks * 7);
  return d;
}

const dayNumFmt = new Intl.DateTimeFormat("pt-PT", { day: "numeric" });
const monthLongFmt = new Intl.DateTimeFormat("pt-PT", { month: "long" });

/** Ex.: "25 a 31 de maio" */
export function formatWeekNavRange(start: Date): string {
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const sm = monthLongFmt.format(start);
  const em = monthLongFmt.format(end);
  const sd = dayNumFmt.format(start);
  const ed = dayNumFmt.format(end);
  if (sm === em) return `${sd} a ${ed} de ${sm}`;
  return `${sd} de ${sm} a ${ed} de ${em}`;
}

/** Ex.: "Esta semana", "Próxima semana", "Semana passada". */
export function formatWeekNavContext(start: Date): string {
  const today = weekStartMonday(new Date().toISOString());
  const diff = Math.round((+start - +today) / (7 * 86400000));
  if (diff === 0) return "Esta semana";
  if (diff === 1) return "Próxima semana";
  if (diff === -1) return "Semana passada";
  if (diff > 1) return `Daqui a ${diff} semanas`;
  return `Há ${Math.abs(diff)} semanas`;
}

export function assignmentsByWeek(weeks: WeekBlock[]): Map<string, WeekBlock> {
  return new Map(weeks.map((w) => [w.key, w]));
}

export function weekBlockForKey(key: string, map: Map<string, WeekBlock>): WeekBlock {
  const hit = map.get(key);
  if (hit) return hit;
  const start = new Date(key);
  return { key, label: weekLabel(start), midweek: [], weekend: [] };
}

function sortRows(a: WeeklyAssignmentRow, b: WeeklyAssignmentRow): number {
  return +new Date(a.date) - +new Date(b.date) || a.publisher.localeCompare(b.publisher, "pt");
}

export function buildWeeklyAssignments(
  meetings: Meeting[],
  assignments: Assignment[],
): WeekBlock[] {
  const rows: WeeklyAssignmentRow[] = [];

  for (const m of meetings) {
    const program = buildMeetingProgram(m);
    const stored = getMeetingAssignments(m.id);

    for (const section of program) {
      for (const part of section.parts) {
        const v: PartAssignment = {
          assignee: stored[part.key]?.assignee ?? part.assignee,
          helper: stored[part.key]?.helper ?? part.helper,
        };
        if (!v.assignee && !v.helper) continue;

        rows.push({
          id: `m-${m.id}-${part.key}`,
          date: m.date,
          time: m.time,
          publisher: v.assignee ?? "—",
          helper: v.helper,
          part: part.title,
          section: section.heading,
          theme: m.theme,
          meetingType: m.type,
          source: "reuniao",
        });
      }
    }
  }

  for (const a of assignments) {
    if (!a.assignee && !a.withWhom) continue;
    rows.push({
      id: `a-${a.id}`,
      date: a.date,
      time: a.time,
      publisher: a.assignee ?? "—",
      helper: a.withWhom,
      part: a.part,
      section: a.title,
      theme: a.title,
      meetingType: a.kind === "clm" ? "clm" : "fim_de_semana",
      source: "parte",
    });
  }

  const byWeek = new Map<string, { midweek: WeeklyAssignmentRow[]; weekend: WeeklyAssignmentRow[] }>();
  for (const row of rows) {
    const start = weekStartMonday(row.date);
    const key = start.toISOString().slice(0, 10);
    const bucket = byWeek.get(key) ?? { midweek: [], weekend: [] };
    if (row.meetingType === "clm") bucket.midweek.push(row);
    else bucket.weekend.push(row);
    byWeek.set(key, bucket);
  }

  return [...byWeek.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { midweek, weekend }]) => {
      const start = new Date(key);
      midweek.sort(sortRows);
      weekend.sort(sortRows);
      return { key, label: weekLabel(start), midweek, weekend };
    });
}

export function formatRowDate(iso: string): string {
  return capitalize(`${formatWeekday(iso)}, ${formatShort(iso)}`);
}
