// Tipos de domínio da aplicação da congregação.

export type Role = "publicador" | "pioneiro" | "servo" | "anciao";

export interface Publisher {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone?: string;
  group?: string;
  avatarColor?: string;
}

export type AssignmentKind =
  | "clm" // Vida e Ministério Cristão
  | "discurso" // Discurso público
  | "fim_de_semana"; // Reunião de fim de semana

export interface Assignment {
  id: string;
  kind: AssignmentKind;
  title: string;
  part: string; // ex.: "Tesouros da Palavra de Deus"
  date: string; // ISO
  time?: string;
  location?: string;
  assignee?: string; // publicador designado
  withWhom?: string; // ajudante / leitor
  note?: string;
  confirmed: boolean;
}

export type MeetingType = "clm" | "fim_de_semana";

export interface Meeting {
  id: string;
  type: MeetingType;
  date: string; // ISO
  time: string;
  theme: string;
  chairman?: string;
  speaker?: string;
  congregation?: string;
  /** Leitura semanal (WOL / manual de atividades). */
  weeklyBibleReading?: string;
  /** Título do estudo de A Sentinela (WOL). */
  watchtowerStudy?: string;
  /** Ligação à semana na Biblioteca Online. */
  wolUrl?: string;
}

export interface FieldServiceMeeting {
  id: string;
  /** Liga à saída definida no workspace (`FieldServiceOuting.id`). */
  outingId?: string;
  date: string;
  time: string;
  conductor?: string;
  location: string;
  materialSource?: string;
  type: "grupo" | "testemunho_publico";
}

export interface FieldServiceReport {
  id: string;
  publisherId: string;
  publisherName: string;
  /** Nome do grupo de serviço no momento da submissão */
  group: string;
  monthLabel: string; // ex.: "Junho 2026"
  month: string; // YYYY-MM
  hours?: number; // só pioneiros/auxiliares
  participated: boolean;
  studies: number;
  notes?: string;
  pioneer: boolean;
  submittedAt?: string;
}

export type DutyKind =
  | "indicador"
  | "seguranca"
  | "som"
  | "video"
  | "plataforma"
  | "microfones"
  | "limpeza"
  | "jardim"
  | "anfitriao"
  | "zoom";

export interface Duty {
  id: string;
  kind: DutyKind;
  date: string;
  time?: string;
  note?: string;
}

export type EventKind =
  | "superintendente"
  | "assembleia"
  | "congresso"
  | "discurso_especial"
  | "memorial"
  | "manutencao"
  | "reuniao_pioneiros"
  | "reuniao_anciaos"
  | "outro";

export interface CongregationEvent {
  id: string;
  kind: EventKind;
  title: string;
  date: string;
  endDate?: string;
  time?: string;
  location?: string;
  description?: string;
}

export type BoardItemKind = "anuncio" | "documento" | "carta";

export interface BoardItem {
  id: string;
  kind: BoardItemKind;
  title: string;
  date: string;
  summary?: string;
  body?: string;
  fileName?: string;
}

export type TerritoryStatus = "disponivel" | "ativo" | "por_devolver" | "concluido";

export interface Territory {
  id: string;
  code: string;
  name: string;
  status: TerritoryStatus;
  createdAt: string;
  assignedAt?: string;
  assignedTo?: string;
  dueAt?: string;
  mapUrl?: string;
  notes?: string;
  /** Imagem do mapa (data URL), guardada em modo demonstração. */
  photoData?: string;
  photoFileName?: string;
}

export type LiteratureStatus = "pedido" | "preparado" | "entregue";

export interface LiteratureRequest {
  id: string;
  item: string;
  quantity: number;
  language: string;
  status: LiteratureStatus;
  requestedAt: string;
}

export interface AwayPeriod {
  id: string;
  publisherId: string;
  publisherName: string;
  from: string;
  to: string;
  reason?: string;
}

export interface ServiceGroup {
  id: string;
  name: string;
  overseer: string;
  overseerPhone: string;
  assistant?: string;
  members: string[];
}

export interface HistoryEntry {
  month: string; // YYYY-MM
  monthLabel: string;
  participated: boolean;
  hours?: number;
  studies: number;
}

export interface Settings {
  theme: "auto" | "claro" | "escuro";
  notifications: boolean;
  initialReminderDays: number;
  finalReminderHours: number;
  highContrast: boolean;
  largeText: boolean;
}
