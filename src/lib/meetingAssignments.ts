// Designações por parte de cada reunião (modo demo, persistido em localStorage).
// Estrutura: meetingId -> partKey -> { assignee, helper }

const KEY = "jw-app:meeting-assignments";

export interface PartAssignment {
  assignee?: string;
  helper?: string;
}

type AllAssignments = Record<string, Record<string, PartAssignment>>;

function readAll(): AllAssignments {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as AllAssignments;
  } catch {
    return {};
  }
}

function writeAll(all: AllAssignments) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* sem persistência disponível */
  }
}

export function getMeetingAssignments(meetingId: string): Record<string, PartAssignment> {
  return readAll()[meetingId] ?? {};
}

/** Conta slots designados vs. total (responsável + ajudante/leitor quando aplicável). */
export function countAssignmentSlots(
  meetingId: string,
  parts: { key: string; helperRole?: string }[],
  defaults: Record<string, PartAssignment>,
): { filled: number; total: number } {
  const stored = getMeetingAssignments(meetingId);
  let filled = 0;
  let total = 0;
  for (const part of parts) {
    total++;
    const v = { ...defaults[part.key], ...stored[part.key] };
    if (v.assignee) filled++;
    if (part.helperRole) {
      total++;
      if (v.helper) filled++;
    }
  }
  return { filled, total };
}

export function setPartAssignment(meetingId: string, partKey: string, value: PartAssignment) {
  const all = readAll();
  const current = all[meetingId] ?? {};
  const next: PartAssignment = { ...current[partKey], ...value };
  // limpar campos vazios
  if (!next.assignee) delete next.assignee;
  if (!next.helper) delete next.helper;
  if (!next.assignee && !next.helper) {
    delete current[partKey];
  } else {
    current[partKey] = next;
  }
  all[meetingId] = current;
  writeAll(all);
}
