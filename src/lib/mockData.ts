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

const today = new Date();
function inDays(days: number, hours = 0): string {
  const d = new Date(today);
  d.setDate(d.getDate() + days);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
}

export const currentUser: Publisher = {
  id: "p1",
  name: "Carolina Guerreiro",
  role: "publicador",
  email: "carolina@exemplo.pt",
  phone: "+351 912 345 678",
  group: "Grupo 3 — Centro",
  avatarColor: "#15514A",
};

export const assignments: Assignment[] = [
  {
    id: "a1",
    kind: "clm",
    title: "Faça Seu Melhor no Ministério",
    part: "Iniciando conversas",
    date: inDays(2, 1),
    time: "19:45",
    location: "Salão do Reino",
    assignee: "Carolina Guerreiro",
    withWhom: "Ana Martins",
    confirmed: true,
  },
  {
    id: "a2",
    kind: "clm",
    title: "Tesouros da Palavra de Deus",
    part: "Leitura da Bíblia",
    date: inDays(9),
    time: "19:30",
    location: "Salão do Reino",
    assignee: "Pedro Lima",
    confirmed: false,
  },
  {
    id: "a3",
    kind: "discurso",
    title: "Discurso Público n.º 54",
    part: "Local",
    date: inDays(12),
    time: "10:00",
    location: "Salão do Reino — Centro",
    assignee: "Tiago Nunes",
    confirmed: true,
  },
  {
    id: "a4",
    kind: "fim_de_semana",
    title: "Leitor de A Sentinela",
    part: "Leitor",
    date: inDays(12),
    time: "10:30",
    location: "Salão do Reino — Centro",
    assignee: "Sofia Reis",
    confirmed: true,
  },
];

export const meetings: Meeting[] = [
  {
    id: "m1",
    type: "clm",
    date: inDays(2),
    time: "19:30",
    theme: "Vida e Ministério Cristão",
    chairman: "João Pereira",
  },
  {
    id: "m2",
    type: "fim_de_semana",
    date: inDays(5),
    time: "10:00",
    theme: "Como manter a esperança viva?",
    speaker: "Miguel Sousa",
    congregation: "Congregação Norte",
  },
  {
    id: "m3",
    type: "clm",
    date: inDays(9),
    time: "19:30",
    theme: "Vida e Ministério Cristão",
    chairman: "Rui Costa",
  },
];

export const fieldServiceMeetings: FieldServiceMeeting[] = [
  {
    id: "fs1",
    date: inDays(1),
    time: "09:30",
    conductor: "Pedro Lima",
    location: "Salão do Reino",
    type: "grupo",
  },
  {
    id: "fs2",
    date: inDays(3),
    time: "10:00",
    conductor: "Sofia Reis",
    location: "Praça do Comércio — banca",
    type: "testemunho_publico",
  },
  {
    id: "fs3",
    date: inDays(8),
    time: "09:30",
    conductor: "Pedro Lima",
    location: "Salão do Reino",
    type: "grupo",
  },
];

export const reports: FieldServiceReport[] = [
  {
    id: "r1",
    publisherId: "p1",
    publisherName: "Carolina Guerreiro",
    group: "Grupo 3 — Centro",
    monthLabel: "Maio 2026",
    month: "2026-05",
    participated: true,
    studies: 2,
    pioneer: false,
    submittedAt: inDays(-35),
  },
  {
    id: "r2",
    publisherId: "p2",
    publisherName: "Pedro Lima",
    group: "Grupo 3 — Centro",
    monthLabel: "Maio 2026",
    month: "2026-05",
    participated: true,
    studies: 1,
    pioneer: false,
    submittedAt: inDays(-34),
  },
  {
    id: "r3",
    publisherId: "p3",
    publisherName: "Ana Martins",
    group: "Grupo 1 — Norte",
    monthLabel: "Maio 2026",
    month: "2026-05",
    participated: true,
    studies: 4,
    hours: 62,
    pioneer: true,
    submittedAt: inDays(-33),
  },
  {
    id: "r4",
    publisherId: "p1",
    publisherName: "Carolina Guerreiro",
    group: "Grupo 3 — Centro",
    monthLabel: "Junho 2026",
    month: "2026-06",
    participated: true,
    studies: 1,
    pioneer: false,
    submittedAt: inDays(-2),
  },
  {
    id: "r5",
    publisherId: "p3",
    publisherName: "Ana Martins",
    group: "Grupo 1 — Norte",
    monthLabel: "Junho 2026",
    month: "2026-06",
    participated: true,
    studies: 3,
    hours: 58,
    pioneer: true,
    submittedAt: inDays(-1),
  },
  {
    id: "r6",
    publisherId: "p5",
    publisherName: "Sofia Reis",
    group: "Grupo 2 — Sul",
    monthLabel: "Junho 2026",
    month: "2026-06",
    participated: false,
    studies: 0,
    pioneer: true,
    hours: 0,
    notes: "Doente durante a maior parte do mês.",
    submittedAt: inDays(-1),
  },
];

export const duties: Duty[] = [
  { id: "d1", kind: "indicador", date: inDays(5), time: "09:45" },
  { id: "d2", kind: "som", date: inDays(9), time: "19:15" },
  { id: "d3", kind: "limpeza", date: inDays(6), note: "Equipa B — após reunião" },
];

export const events: CongregationEvent[] = [
  {
    id: "e1",
    kind: "superintendente",
    title: "Visita do Superintendente de Circuito",
    date: inDays(20),
    endDate: inDays(26),
    description: "Semana especial de atividades com o irmão Almeida.",
  },
  {
    id: "e2",
    kind: "memorial",
    title: "Celebração da Morte de Cristo",
    date: inDays(40),
    time: "20:00",
    location: "Salão do Reino",
  },
  {
    id: "e3",
    kind: "assembleia",
    title: "Assembleia de Circuito",
    date: inDays(60),
    location: "Centro de Assembleias de Lisboa",
  },
];

export const board: BoardItem[] = [
  {
    id: "b1",
    kind: "anuncio",
    title: "Limpeza do Salão do Reino",
    date: inDays(-1),
    summary: "A equipa B fica responsável pela limpeza este sábado.",
    body: "Pedimos a todos os que puderem ajudar que cheguem 15 minutos antes do horário combinado. Obrigado pela vossa colaboração.",
  },
  {
    id: "b2",
    kind: "carta",
    title: "Carta do Departamento de Serviço",
    date: inDays(-4),
    summary: "Orientações sobre o testemunho público para o próximo trimestre.",
  },
  {
    id: "b3",
    kind: "documento",
    title: "Horário de Limpeza — 2.º Trimestre",
    date: inDays(-10),
    fileName: "horario-limpeza-q2.pdf",
  },
];

export const territories: Territory[] = [
  {
    id: "t1",
    code: "T-014",
    name: "Bairro da Estrela",
    status: "ativo",
    createdAt: inDays(-400),
    assignedAt: inDays(-30),
    assignedTo: "João Pereira",
    dueAt: inDays(30),
  },
  {
    id: "t2",
    code: "T-021",
    name: "Avenida Central",
    status: "por_devolver",
    createdAt: inDays(-400),
    assignedAt: inDays(-120),
    assignedTo: "Maria Silva",
    dueAt: inDays(-5),
  },
  {
    id: "t3",
    code: "T-008",
    name: "Zona do Parque",
    status: "disponivel",
    createdAt: inDays(-60),
  },
  {
    id: "t4",
    code: "T-033",
    name: "Rua das Flores",
    status: "disponivel",
    createdAt: inDays(-60),
  },
];

export const literature: LiteratureRequest[] = [
  {
    id: "l1",
    item: "Bíblia — Tradução do Novo Mundo (capa dura)",
    quantity: 2,
    language: "Português",
    status: "preparado",
    requestedAt: inDays(-3),
  },
  {
    id: "l2",
    item: "Brochura «Boas Notícias»",
    quantity: 10,
    language: "Português",
    status: "pedido",
    requestedAt: inDays(-1),
  },
];

export const awayPeriods: AwayPeriod[] = [
  {
    id: "ap1",
    publisherId: "u1",
    publisherName: "Carolina Guerreiro",
    from: inDays(14),
    to: inDays(21),
    reason: "Férias em família",
  },
  {
    id: "ap2",
    publisherId: "p3",
    publisherName: "Ana Martins",
    from: inDays(30),
    to: inDays(37),
    reason: "Viagem de trabalho",
  },
  {
    id: "ap3",
    publisherId: "p5",
    publisherName: "Sofia Reis",
    from: inDays(7),
    to: inDays(10),
    reason: "Compromissos pessoais",
  },
];

export const serviceGroups: ServiceGroup[] = [
  {
    id: "g1",
    name: "Grupo 3 — Centro",
    overseer: "Pedro Lima",
    overseerPhone: "+351 919 000 111",
    assistant: "Tiago Nunes",
    members: ["Carolina Guerreiro", "Pedro Lima", "Tiago Nunes"],
  },
  {
    id: "g2",
    name: "Grupo 1 — Norte",
    overseer: "João Pereira",
    overseerPhone: "+351 911 888 444",
    assistant: "Ana Martins",
    members: ["João Pereira", "Ana Martins", "Inês Carvalho"],
  },
  {
    id: "g3",
    name: "Grupo 2 — Sul",
    overseer: "Manuel Dias",
    overseerPhone: "+351 962 555 777",
    members: ["Manuel Dias", "Sofia Reis"],
  },
];

export const history: HistoryEntry[] = [
  { month: "2025-09", monthLabel: "Set", participated: true, studies: 1 },
  { month: "2025-10", monthLabel: "Out", participated: true, studies: 2 },
  { month: "2025-11", monthLabel: "Nov", participated: true, studies: 2 },
  { month: "2025-12", monthLabel: "Dez", participated: false, studies: 0 },
  { month: "2026-01", monthLabel: "Jan", participated: true, studies: 1 },
  { month: "2026-02", monthLabel: "Fev", participated: true, studies: 3 },
  { month: "2026-03", monthLabel: "Mar", participated: true, studies: 2 },
  { month: "2026-04", monthLabel: "Abr", participated: true, studies: 2 },
  { month: "2026-05", monthLabel: "Mai", participated: true, studies: 2 },
];
