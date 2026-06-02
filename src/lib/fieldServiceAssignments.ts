// Designações por saída ao campo (modo demo, localStorage).

const KEY = "jw-app:field-service-assignments";

export interface FieldServiceAssignment {
  conductor?: string;
  materialSource?: string;
}

type AllAssignments = Record<string, FieldServiceAssignment>;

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
    /* sem persistência */
  }
}

export function getFieldServiceAssignment(meetingId: string): FieldServiceAssignment {
  return readAll()[meetingId] ?? {};
}

export function setFieldServiceAssignment(
  meetingId: string,
  patch: FieldServiceAssignment,
) {
  const all = readAll();
  const next: FieldServiceAssignment = { ...all[meetingId], ...patch };
  if (!next.conductor) delete next.conductor;
  if (!next.materialSource) delete next.materialSource;
  if (!next.conductor && !next.materialSource) delete all[meetingId];
  else all[meetingId] = next;
  writeAll(all);
}

export function mergeFieldServiceAssignment<T extends { id: string; conductor?: string }>(
  meeting: T,
): T & { materialSource?: string } {
  const a = getFieldServiceAssignment(meeting.id);
  return {
    ...meeting,
    conductor: a.conductor ?? meeting.conductor,
    materialSource: a.materialSource,
  };
}
