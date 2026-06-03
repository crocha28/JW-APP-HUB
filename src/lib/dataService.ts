import * as mock from "./mockData";
import { isSupabaseConfigured, supabase } from "./supabase";
import { getWorkspace } from "./congregation";
import {
  alignAssignments,
  generateFieldService,
  generateMeetings,
} from "./schedule";
import { ensureWolMaterialsLoaded, enrichMeetingsWithWol } from "./wol";
import {
  loadTerritories,
  saveTerritories,
  seedTerritoriesIfEmpty,
  territoryPhotoToDataUrl,
} from "./territoriesStorage";
import type {
  Assignment,
  AwayPeriod,
  BoardItem,
  CongregationEvent,
  Duty,
  FieldServiceMeeting,
  FieldServiceReport,
  HistoryEntry,
  LiteratureRequest,
  Meeting,
  Publisher,
  ServiceGroup,
  Territory,
} from "./types";

/**
 * Camada de acesso a dados local-first.
 *
 * Em modo demonstração os dados vivem em memória (a partir de `mockData`).
 * Quando o Supabase está configurado, as leituras tentam a tabela correspondente
 * e, em caso de falha, recorrem aos dados de exemplo — o que permite desenvolver
 * o frontend antes de o backend estar completo.
 */

type Store = {
  assignments: Assignment[];
  meetings: Meeting[];
  fieldServiceMeetings: FieldServiceMeeting[];
  reports: FieldServiceReport[];
  duties: Duty[];
  events: CongregationEvent[];
  board: BoardItem[];
  territories: Territory[];
  literature: LiteratureRequest[];
  awayPeriods: AwayPeriod[];
  serviceGroups: ServiceGroup[];
  history: HistoryEntry[];
};

const store: Store = {
  assignments: [...mock.assignments],
  meetings: [...mock.meetings],
  fieldServiceMeetings: [...mock.fieldServiceMeetings],
  reports: [...mock.reports],
  duties: [...mock.duties],
  events: [...mock.events],
  board: [...mock.board],
  territories: seedTerritoriesIfEmpty(mock.territories),
  literature: [...mock.literature],
  awayPeriods: [...mock.awayPeriods],
  serviceGroups: [...mock.serviceGroups],
  history: [...mock.history],
};

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const uid = () => Math.random().toString(36).slice(2, 10);

function sortTerritories(list: Territory[]): Territory[] {
  return [...list].sort((a, b) => a.code.localeCompare(b.code, "pt"));
}

function persistTerritories() {
  saveTerritories(store.territories);
}

function syncTerritoriesFromStorage() {
  const stored = loadTerritories();
  if (stored.length > 0) store.territories = stored;
}

async function read<K extends keyof Store>(key: K): Promise<Store[K]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from(key).select("*");
    if (!error && data && data.length) return data as Store[K];
  }
  await delay();
  return store[key];
}

export const dataService = {
  getCurrentUser: async (): Promise<Publisher> => {
    await delay();
    return mock.currentUser;
  },

  getAssignments: async (): Promise<Assignment[]> => {
    const ws = getWorkspace();
    if (!isSupabaseConfigured && ws) {
      await delay();
      return alignAssignments(ws, store.assignments);
    }
    return read("assignments");
  },
  getMeetings: async (): Promise<Meeting[]> => {
    void ensureWolMaterialsLoaded();
    const ws = getWorkspace();
    let meetings: Meeting[];
    if (!isSupabaseConfigured && ws) {
      await delay();
      meetings = generateMeetings(ws);
    } else {
      meetings = await read("meetings");
    }
    return enrichMeetingsWithWol(meetings);
  },
  getFieldServiceMeetings: async (): Promise<FieldServiceMeeting[]> => {
    const ws = getWorkspace();
    if (!isSupabaseConfigured && ws) {
      await delay();
      return generateFieldService(ws);
    }
    return read("fieldServiceMeetings");
  },
  getReports: () => read("reports"),
  getDuties: () => read("duties"),
  getEvents: () => read("events"),
  getBoard: () => read("board"),
  getTerritories: async (): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from("territories").select("*");
      if (!error && data?.length) {
        store.territories = sortTerritories(data as Territory[]);
        persistTerritories();
        return store.territories;
      }
    }
    await delay();
    return sortTerritories(store.territories);
  },
  getLiterature: () => read("literature"),
  getAwayPeriods: () => read("awayPeriods"),
  getServiceGroups: () => read("serviceGroups"),
  getHistory: () => read("history"),

  createServiceGroup: async (
    data: Omit<ServiceGroup, "id">,
  ): Promise<ServiceGroup[]> => {
    const entry: ServiceGroup = { ...data, id: uid() };
    store.serviceGroups = [...store.serviceGroups, entry].sort((a, b) =>
      a.name.localeCompare(b.name, "pt"),
    );
    await delay(200);
    return store.serviceGroups;
  },

  updateServiceGroup: async (
    id: string,
    data: Partial<Omit<ServiceGroup, "id">>,
  ): Promise<ServiceGroup[]> => {
    store.serviceGroups = store.serviceGroups
      .map((g) => (g.id === id ? { ...g, ...data } : g))
      .sort((a, b) => a.name.localeCompare(b.name, "pt"));
    await delay(150);
    return store.serviceGroups;
  },

  deleteServiceGroup: async (id: string): Promise<ServiceGroup[]> => {
    store.serviceGroups = store.serviceGroups.filter((g) => g.id !== id);
    await delay(80);
    return store.serviceGroups;
  },

  toggleAssignmentConfirmed: async (id: string): Promise<Assignment[]> => {
    store.assignments = store.assignments.map((a) =>
      a.id === id ? { ...a, confirmed: !a.confirmed } : a,
    );
    await delay(60);
    return store.assignments;
  },

  upsertServiceReport: async (
    report: Omit<FieldServiceReport, "id" | "submittedAt"> & { id?: string },
  ): Promise<FieldServiceReport[]> => {
    const idx = store.reports.findIndex(
      (r) =>
        (report.id && r.id === report.id) ||
        (r.month === report.month && r.publisherId === report.publisherId),
    );
    const previous = idx >= 0 ? store.reports[idx] : null;
    const entry: FieldServiceReport = {
      ...report,
      id: previous?.id ?? report.id ?? uid(),
      submittedAt: previous?.submittedAt ?? new Date().toISOString(),
    };
    if (idx >= 0) {
      store.reports = store.reports.map((r, i) => (i === idx ? entry : r));
    } else {
      store.reports = [entry, ...store.reports];
    }
    if (isSupabaseConfigured && supabase) {
      await supabase.from("reports").upsert(entry).then(() => undefined, () => undefined);
    }
    await delay(200);
    return store.reports;
  },

  submitReport: async (
    report: Omit<FieldServiceReport, "id" | "submittedAt">,
  ): Promise<FieldServiceReport[]> => {
    return dataService.upsertServiceReport(report);
  },

  requestLiterature: async (
    req: Omit<LiteratureRequest, "id" | "status" | "requestedAt">,
  ): Promise<LiteratureRequest[]> => {
    const entry: LiteratureRequest = {
      ...req,
      id: uid(),
      status: "pedido",
      requestedAt: new Date().toISOString(),
    };
    store.literature = [entry, ...store.literature];
    await delay(200);
    return store.literature;
  },

  addAwayPeriod: async (
    period: Omit<AwayPeriod, "id">,
  ): Promise<AwayPeriod[]> => {
    const entry: AwayPeriod = { ...period, id: uid() };
    store.awayPeriods = [...store.awayPeriods, entry].sort(
      (a, b) => +new Date(a.from) - +new Date(b.from),
    );
    await delay(200);
    return store.awayPeriods;
  },

  removeAwayPeriod: async (id: string): Promise<AwayPeriod[]> => {
    store.awayPeriods = store.awayPeriods.filter((p) => p.id !== id);
    await delay(80);
    return store.awayPeriods;
  },

  createTerritory: async (
    data: Pick<Territory, "code" | "name"> & Partial<Pick<Territory, "notes" | "mapUrl">>,
  ): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    const code = data.code.trim().toUpperCase();
    const name = data.name.trim();
    if (!code || !name) throw new Error("Código e nome são obrigatórios.");
    if (store.territories.some((t) => t.code.toUpperCase() === code)) {
      throw new Error(`Já existe um território com o código ${code}.`);
    }
    const entry: Territory = {
      id: uid(),
      code,
      name,
      status: "disponivel",
      createdAt: new Date().toISOString(),
      notes: data.notes?.trim() || undefined,
      mapUrl: data.mapUrl?.trim() || undefined,
    };
    store.territories = sortTerritories([...store.territories, entry]);
    persistTerritories();
    await delay(150);
    return store.territories;
  },

  updateTerritory: async (
    id: string,
    data: Partial<Pick<Territory, "code" | "name" | "notes" | "mapUrl">>,
  ): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    const current = store.territories.find((t) => t.id === id);
    if (!current) throw new Error("Território não encontrado.");
    const code = data.code !== undefined ? data.code.trim().toUpperCase() : current.code;
    const name = data.name !== undefined ? data.name.trim() : current.name;
    if (!code || !name) throw new Error("Código e nome são obrigatórios.");
    if (
      store.territories.some((t) => t.id !== id && t.code.toUpperCase() === code)
    ) {
      throw new Error(`Já existe um território com o código ${code}.`);
    }
    store.territories = sortTerritories(
      store.territories.map((t) =>
        t.id === id
          ? {
              ...t,
              code,
              name,
              notes: data.notes !== undefined ? data.notes.trim() || undefined : t.notes,
              mapUrl: data.mapUrl !== undefined ? data.mapUrl.trim() || undefined : t.mapUrl,
            }
          : t,
      ),
    );
    persistTerritories();
    await delay(120);
    return store.territories;
  },

  uploadTerritoryPhoto: async (id: string, file: File): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    const current = store.territories.find((t) => t.id === id);
    if (!current) throw new Error("Território não encontrado.");
    const photoData = await territoryPhotoToDataUrl(file);
    store.territories = sortTerritories(
      store.territories.map((t) =>
        t.id === id
          ? { ...t, photoData, photoFileName: file.name }
          : t,
      ),
    );
    persistTerritories();
    await delay(200);
    return store.territories;
  },

  removeTerritoryPhoto: async (id: string): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    store.territories = sortTerritories(
      store.territories.map((t) =>
        t.id === id
          ? { ...t, photoData: undefined, photoFileName: undefined }
          : t,
      ),
    );
    persistTerritories();
    await delay(80);
    return store.territories;
  },

  deleteTerritory: async (id: string): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    const current = store.territories.find((t) => t.id === id);
    if (!current) throw new Error("Território não encontrado.");
    if (current.status !== "disponivel") {
      throw new Error("Só é possível eliminar territórios disponíveis (sem atribuição ativa).");
    }
    store.territories = store.territories.filter((t) => t.id !== id);
    persistTerritories();
    await delay(80);
    return store.territories;
  },

  assignTerritory: async (
    id: string,
    data: { assignedTo: string; dueAt?: string },
  ): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    const current = store.territories.find((t) => t.id === id);
    if (!current) throw new Error("Território não encontrado.");
    if (current.status !== "disponivel") {
      throw new Error("Este território já está atribuído.");
    }
    const assignedTo = data.assignedTo.trim();
    if (!assignedTo) throw new Error("Indica a quem atribuir o território.");
    store.territories = sortTerritories(
      store.territories.map((t) =>
        t.id === id
          ? {
              ...t,
              status: "ativo",
              assignedTo,
              assignedAt: new Date().toISOString(),
              dueAt: data.dueAt,
            }
          : t,
      ),
    );
    persistTerritories();
    await delay(150);
    return store.territories;
  },

  returnTerritory: async (id: string): Promise<Territory[]> => {
    syncTerritoriesFromStorage();
    store.territories = sortTerritories(
      store.territories.map((t) =>
        t.id === id
          ? {
              ...t,
              status: "disponivel",
              assignedAt: undefined,
              assignedTo: undefined,
              dueAt: undefined,
            }
          : t,
      ),
    );
    persistTerritories();
    await delay(150);
    return store.territories;
  },
};
