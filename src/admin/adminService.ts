import * as mock from "@/lib/mockData";
import { genPersonalCode, getWorkspace } from "@/lib/congregation";
import { generateMeetings } from "@/lib/schedule";
import type {
  AdminDocument,
  AdminPublisher,
  Announcement,
  AuditEntry,
  Congregation,
  DashboardStats,
  Delegate,
} from "./adminTypes";

const uid = () => Math.random().toString(36).slice(2, 10);
const delay = (ms = 140) => new Promise((r) => setTimeout(r, ms));
const code = () => genPersonalCode();

const fallbackCongregation: Congregation = {
  name: "Congregação (demonstração)",
  joinCode: "----",
};

let publishers: AdminPublisher[] = [
  {
    id: "p1",
    name: "Carolina Guerreiro",
    status: "active",
    gender: "female",
    group: "Grupo 3 — Centro",
    privileges: [],
    email: "carolina@exemplo.pt",
    phone: "+351 912 345 678",
    personalCode: "9F4K2A",
    isHeadOfFamily: false,
  },
  {
    id: "p2",
    name: "Pedro Lima",
    status: "active",
    gender: "male",
    group: "Grupo 3 — Centro",
    privileges: ["elder", "reader"],
    email: "pedro.lima@exemplo.pt",
    phone: "+351 919 000 111",
    personalCode: "B7QW31",
    isHeadOfFamily: true,
  },
  {
    id: "p3",
    name: "Ana Martins",
    status: "regular_pioneer",
    gender: "female",
    group: "Grupo 1 — Norte",
    privileges: [],
    email: "ana.martins@exemplo.pt",
    personalCode: "K2M8XP",
    isHeadOfFamily: false,
  },
  {
    id: "p4",
    name: "Tiago Nunes",
    status: "active",
    gender: "male",
    group: "Grupo 3 — Centro",
    privileges: ["servant", "sound", "microphone"],
    email: "tiago.nunes@exemplo.pt",
    phone: "+351 935 222 333",
    personalCode: "R5T9JD",
    isHeadOfFamily: true,
  },
  {
    id: "p5",
    name: "Sofia Reis",
    status: "auxiliary_pioneer",
    gender: "female",
    group: "Grupo 2 — Sul",
    privileges: [],
    email: "sofia.reis@exemplo.pt",
    personalCode: "W3P7KA",
    isHeadOfFamily: false,
  },
  {
    id: "p6",
    name: "Manuel Dias",
    status: "active",
    gender: "male",
    group: "Grupo 2 — Sul",
    privileges: ["attendant"],
    phone: "+351 962 555 777",
    personalCode: "L8N2QF",
    isHeadOfFamily: true,
  },
  {
    id: "p7",
    name: "Inês Carvalho",
    status: "inactive",
    gender: "female",
    group: "Grupo 1 — Norte",
    privileges: [],
    personalCode: "T4H6MZ",
    isHeadOfFamily: false,
  },
  {
    id: "p8",
    name: "João Pereira",
    status: "active",
    gender: "male",
    group: "Grupo 1 — Norte",
    privileges: ["elder"],
    email: "joao.pereira@exemplo.pt",
    phone: "+351 911 888 444",
    personalCode: "C9V5BX",
    isHeadOfFamily: true,
  },
];

let announcements: Announcement[] = [
  {
    id: "an1",
    title: "Limpeza do Salão do Reino",
    body: "A equipa B fica responsável pela limpeza este sábado, após a reunião. Agradecemos a colaboração de todos.",
    date: new Date(Date.now() - 86400000).toISOString(),
    pinned: true,
  },
  {
    id: "an2",
    title: "Campanha especial de testemunho",
    body: "Durante a próxima semana haverá saídas extra ao campo. Inscrevam-se junto do superintendente de grupo.",
    date: new Date(Date.now() - 4 * 86400000).toISOString(),
    pinned: false,
  },
];

const documents: AdminDocument[] = [
  {
    id: "doc1",
    title: "Horário de Limpeza — 2.º Trimestre",
    category: "horario",
    fileName: "horario-limpeza-q2.pdf",
    uploadedAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: "doc2",
    title: "Formulário S-21 (Relatório)",
    category: "formulario",
    fileName: "S-21_PT.pdf",
    uploadedAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
];

let delegates: Delegate[] = [
  {
    id: "dg1",
    publisher: "Inês Carvalho",
    delegate: "João Pereira",
    scope: "Designações e relatórios",
  },
];

let audit: AuditEntry[] = [
  {
    id: "a1",
    at: new Date(Date.now() - 3600000).toISOString(),
    actor: "Pedro Lima",
    action: "Criou designação",
    target: "Leitura da Bíblia — 10/06",
  },
  {
    id: "a2",
    at: new Date(Date.now() - 2 * 3600000).toISOString(),
    actor: "Pedro Lima",
    action: "Adicionou publicador",
    target: "Manuel Dias",
  },
  {
    id: "a3",
    at: new Date(Date.now() - 26 * 3600000).toISOString(),
    actor: "João Pereira",
    action: "Publicou anúncio",
    target: "Limpeza do Salão do Reino",
  },
];

function log(actor: string, action: string, target: string) {
  audit = [
    { id: uid(), at: new Date().toISOString(), actor, action, target },
    ...audit,
  ];
}

export const adminService = {
  getCongregation: async (): Promise<Congregation> => {
    await delay();
    const ws = getWorkspace();
    return ws ? { name: ws.name, joinCode: ws.joinCode } : fallbackCongregation;
  },

  getStats: async (): Promise<DashboardStats> => {
    await delay();
    const ws = getWorkspace();
    return {
      totalPublishers: publishers.length,
      activePublishers: publishers.filter((p) => p.status !== "inactive").length,
      upcomingMeetings: ws ? generateMeetings(ws).length : mock.meetings.length,
      unassignedParts: 2,
      upcomingDuties: mock.duties.length,
      upcomingEvents: mock.events.length,
      openTerritories: mock.territories.filter((t) => t.status !== "concluido").length,
      pendingLiterature: mock.literature.filter((l) => l.status === "pedido").length,
      reportsThisMonth: mock.reports.length,
    };
  },

  getPublishers: async (): Promise<AdminPublisher[]> => {
    await delay();
    return [...publishers];
  },

  createPublisher: async (
    data: Omit<AdminPublisher, "id" | "personalCode">,
    actor: string,
  ): Promise<AdminPublisher> => {
    const entry: AdminPublisher = { ...data, id: uid(), personalCode: code() };
    publishers = [entry, ...publishers];
    log(actor, "Adicionou publicador", entry.name);
    await delay();
    return entry;
  },

  updatePublisher: async (
    id: string,
    data: Partial<AdminPublisher>,
    actor: string,
  ): Promise<AdminPublisher[]> => {
    publishers = publishers.map((p) => (p.id === id ? { ...p, ...data } : p));
    const name = publishers.find((p) => p.id === id)?.name ?? "";
    log(actor, "Atualizou publicador", name);
    await delay();
    return [...publishers];
  },

  deletePublisher: async (id: string, actor: string): Promise<AdminPublisher[]> => {
    const name = publishers.find((p) => p.id === id)?.name ?? "";
    publishers = publishers.filter((p) => p.id !== id);
    log(actor, "Eliminou publicador", name);
    await delay();
    return [...publishers];
  },

  getAnnouncements: async (): Promise<Announcement[]> => {
    await delay();
    return [...announcements].sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.date) - +new Date(a.date),
    );
  },

  createAnnouncement: async (
    data: Omit<Announcement, "id" | "date">,
    actor: string,
  ): Promise<Announcement[]> => {
    announcements = [
      { ...data, id: uid(), date: new Date().toISOString() },
      ...announcements,
    ];
    log(actor, "Publicou anúncio", data.title);
    await delay();
    return [...announcements];
  },

  deleteAnnouncement: async (id: string): Promise<Announcement[]> => {
    announcements = announcements.filter((a) => a.id !== id);
    await delay(80);
    return [...announcements];
  },

  getDocuments: async (): Promise<AdminDocument[]> => {
    await delay();
    return [...documents];
  },

  getDelegates: async (): Promise<Delegate[]> => {
    await delay();
    return [...delegates];
  },

  addDelegate: async (data: Omit<Delegate, "id">): Promise<Delegate[]> => {
    delegates = [...delegates, { ...data, id: uid() }];
    await delay();
    return [...delegates];
  },

  removeDelegate: async (id: string): Promise<Delegate[]> => {
    delegates = delegates.filter((d) => d.id !== id);
    await delay(80);
    return [...delegates];
  },

  getAudit: async (): Promise<AuditEntry[]> => {
    await delay();
    return [...audit];
  },
};
