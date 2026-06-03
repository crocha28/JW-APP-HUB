export type PublisherStatus =
  | "active"
  | "inactive"
  | "regular_pioneer"
  | "auxiliary_pioneer";

export type Privilege =
  | "elder"
  | "servant"
  | "reader"
  | "attendant"
  | "sound"
  | "microphone";

export interface AdminPublisher {
  id: string;
  name: string;
  status: PublisherStatus;
  gender: "male" | "female";
  group?: string;
  privileges: Privilege[];
  email?: string;
  phone?: string;
  personalCode: string;
  isHeadOfFamily: boolean;
  notes?: string;
}

export interface Congregation {
  name: string;
  joinCode: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  date: string;
  pinned: boolean;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
}

export interface Delegate {
  id: string;
  publisher: string;
  delegate: string;
  scope: string;
}

export interface AdminDocument {
  id: string;
  title: string;
  category: "carta" | "formulario" | "horario" | "outro";
  fileName: string;
  uploadedAt: string;
}

/** Discurso público (ficheiro PDF ou documento para a congregação). */
export interface PublicDiscourse {
  id: string;
  /** Número oficial do discurso (ex.: 54). */
  number: number;
  title: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  /** Data URL ou base64 do ficheiro (modo demonstração, armazenamento local). */
  fileData?: string;
  uploadedAt?: string;
  notes?: string;
}

export interface DashboardStats {
  totalPublishers: number;
  activePublishers: number;
  upcomingMeetings: number;
  unassignedParts: number;
  upcomingDuties: number;
  upcomingEvents: number;
  openTerritories: number;
  pendingLiterature: number;
  reportsThisMonth: number;
}

export const STATUS_LABEL: Record<PublisherStatus, string> = {
  active: "Ativo",
  inactive: "Inativo",
  regular_pioneer: "Pioneiro Regular",
  auxiliary_pioneer: "Pioneiro Auxiliar",
};

export const PRIVILEGE_LABEL: Record<Privilege, string> = {
  elder: "Ancião",
  servant: "Servo Ministerial",
  reader: "Leitor",
  attendant: "Indicador",
  sound: "Som",
  microphone: "Microfones",
};
