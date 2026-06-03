// Workspace da congregação (modo demonstração, persistido em localStorage).
// É criado pelo administrador no primeiro acesso e guarda os dados básicos
// da congregação: horário das reuniões e saídas de pregação.

export interface MeetingSchedule {
  weekday: number; // 0 = Domingo … 6 = Sábado
  time: string; // "HH:MM"
}

export interface FieldServiceOuting {
  id: string;
  weekday: number;
  time: string;
  location: string;
}

export interface Workspace {
  name: string;
  adminName: string;
  joinCode: string; // código da congregação (partilhado com todos)
  adminCode: string; // código pessoal do administrador
  midweek: MeetingSchedule;
  weekend: MeetingSchedule;
  outings: FieldServiceOuting[];
  createdAt: string;
}

export interface CreateWorkspaceInput {
  name: string;
  adminName: string;
  midweek: MeetingSchedule;
  weekend: MeetingSchedule;
  outings: Omit<FieldServiceOuting, "id">[];
}

const KEY = "jw-app:congregation";

export const WEEKDAYS = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export const weekdayLabel = (n: number): string =>
  WEEKDAYS[((n % 7) + 7) % 7] ?? "—";

// Carateres sem ambiguidade (sem O/0, I/1, etc.).
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomChars(len: number): string {
  return Array.from(
    { length: len },
    () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)],
  ).join("");
}

/** Código da congregação no formato XXXX-XXXX. */
export function genJoinCode(): string {
  return `${randomChars(4)}-${randomChars(4)}`;
}

/** Código pessoal de 6 carateres. */
export function genPersonalCode(): string {
  return randomChars(6);
}

export function getWorkspace(): Workspace | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Workspace) : null;
  } catch {
    return null;
  }
}

export function saveWorkspace(ws: Workspace): void {
  localStorage.setItem(KEY, JSON.stringify(ws));
}

export function createWorkspace(input: CreateWorkspaceInput): Workspace {
  const ws: Workspace = {
    name: input.name.trim(),
    adminName: input.adminName.trim(),
    joinCode: genJoinCode(),
    adminCode: genPersonalCode(),
    midweek: input.midweek,
    weekend: input.weekend,
    outings: input.outings
      .filter((o) => o.location.trim())
      .map((o) => ({ ...o, location: o.location.trim(), id: randomChars(6) })),
    createdAt: new Date().toISOString(),
  };
  saveWorkspace(ws);
  return ws;
}

export function clearWorkspace(): void {
  localStorage.removeItem(KEY);
}

export type UpdateWorkspaceScheduleInput = {
  midweek: MeetingSchedule;
  weekend: MeetingSchedule;
  outings: Array<{ id?: string; weekday: number; time: string; location: string }>;
};

export const WORKSPACE_UPDATED_EVENT = "jw-app:workspace-updated";

/** Atualiza horários de reuniões e saídas; dispara evento para recarregar ecrãs dependentes. */
export function updateWorkspaceSchedule(input: UpdateWorkspaceScheduleInput): Workspace {
  const current = getWorkspace();
  if (!current) throw new Error("Não existe workspace configurado.");

  const outings: FieldServiceOuting[] = input.outings
    .filter((o) => o.location.trim())
    .map((o, i) => ({
      id: o.id?.trim() || current.outings[i]?.id || randomChars(6),
      weekday: o.weekday,
      time: o.time,
      location: o.location.trim(),
    }));

  const ws: Workspace = {
    ...current,
    midweek: input.midweek,
    weekend: input.weekend,
    outings,
  };
  saveWorkspace(ws);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(WORKSPACE_UPDATED_EVENT));
  }
  return ws;
}
