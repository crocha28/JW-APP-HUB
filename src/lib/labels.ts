import type { AssignmentKind, BoardItemKind, DutyKind, EventKind } from "./types";
import type { IconName } from "@/components/Icon";

export const assignmentKindLabel: Record<AssignmentKind, string> = {
  clm: "Vida e Ministério",
  discurso: "Discurso Público",
  fim_de_semana: "Fim de Semana",
};

export const dutyKindLabel: Record<DutyKind, string> = {
  indicador: "Indicador",
  seguranca: "Segurança",
  som: "Som",
  video: "Vídeo",
  plataforma: "Plataforma",
  microfones: "Microfones",
  limpeza: "Limpeza do Salão",
  jardim: "Jardim e Exterior",
  anfitriao: "Anfitrião do Orador",
  zoom: "Anfitrião Zoom",
};

export const dutyKindIcon: Record<DutyKind, IconName> = {
  indicador: "user",
  seguranca: "duty",
  som: "speaker",
  video: "event",
  plataforma: "grid",
  microfones: "mic",
  limpeza: "sparkles",
  jardim: "sparkles",
  anfitriao: "user",
  zoom: "event",
};

export const eventKindLabel: Record<EventKind, string> = {
  superintendente: "Superintendente de Circuito",
  assembleia: "Assembleia",
  congresso: "Congresso",
  discurso_especial: "Discurso Especial",
  memorial: "Comemoração",
  manutencao: "Manutenção",
  reuniao_pioneiros: "Reunião de Pioneiros",
  reuniao_anciaos: "Reunião de Anciãos",
  outro: "Evento",
};

export const boardKindLabel: Record<BoardItemKind, string> = {
  anuncio: "Anúncio",
  documento: "Documento",
  carta: "Carta",
};

export const boardKindIcon: Record<BoardItemKind, IconName> = {
  anuncio: "board",
  documento: "doc",
  carta: "letter",
};
