// Gera a estrutura de uma reunião (secções e partes), conforme o tipo.
// As pessoas de cada parte são designáveis e guardadas em meetingAssignments.

import type { Meeting } from "./types";

export type SectionTone = "treasures" | "ministry" | "living" | "weekend" | "neutral";

export interface ProgramPart {
  key: string;
  title: string;
  duration?: string;
  /** Rótulo do responsável principal (ex.: "Orador", "Dirigente"). */
  role?: string;
  /** Sugestão inicial de responsável. */
  assignee?: string;
  /** Rótulo do segundo responsável, quando existe (ex.: "Ajudante", "Leitor"). */
  helperRole?: string;
  helper?: string;
  /** Informação adicional não designável (ex.: congregação visitante). */
  note?: string;
}

export interface ProgramSection {
  heading: string;
  tone: SectionTone;
  parts: ProgramPart[];
}

const POOL = [
  "Pedro Lima",
  "João Pereira",
  "Tiago Nunes",
  "Manuel Dias",
  "Ana Martins",
  "Sofia Reis",
  "Carolina Guerreiro",
  "Inês Carvalho",
];

function seedFromId(id: string): number {
  let s = 0;
  for (const c of id) s += c.charCodeAt(0);
  return s;
}

export function buildMeetingProgram(meeting: Meeting): ProgramSection[] {
  const seed = seedFromId(meeting.id);
  const pick = (i: number) => POOL[(seed + i) % POOL.length];

  if (meeting.type === "clm") {
    return [
      {
        heading: "Início",
        tone: "neutral",
        parts: [
          { key: "s0p0", title: "Cântico e oração", duration: "5 min", role: "Oração", assignee: meeting.chairman ?? pick(0) },
          { key: "s0p1", title: "Comentários iniciais", duration: "1 min", role: "Presidente", assignee: meeting.chairman ?? pick(0) },
        ],
      },
      {
        heading: "Tesouros da Palavra de Deus",
        tone: "treasures",
        parts: [
          { key: "s1p0", title: "Discurso", duration: "10 min", assignee: pick(1) },
          { key: "s1p1", title: "Joias espirituais", duration: "10 min", assignee: pick(2) },
          { key: "s1p2", title: "Leitura da Bíblia", duration: "4 min", assignee: pick(3) },
        ],
      },
      {
        heading: "Empenhe-se no Ministério",
        tone: "ministry",
        parts: [
          { key: "s2p0", title: "Iniciando conversas", duration: "3 min", assignee: pick(4), helperRole: "Ajudante", helper: pick(5) },
          { key: "s2p1", title: "Cultivando o interesse", duration: "4 min", assignee: pick(6), helperRole: "Ajudante", helper: pick(7) },
          { key: "s2p2", title: "Discurso", duration: "5 min", assignee: pick(2) },
        ],
      },
      {
        heading: "Nossa Vida Cristã",
        tone: "living",
        parts: [
          { key: "s3p0", title: "Necessidades locais", duration: "15 min", assignee: meeting.chairman ?? pick(1) },
          { key: "s3p1", title: "Estudo bíblico de congregação", duration: "30 min", role: "Dirigente", assignee: pick(3), helperRole: "Leitor", helper: pick(4) },
          { key: "s3p2", title: "Comentários finais", duration: "3 min", role: "Presidente", assignee: meeting.chairman ?? pick(1) },
          { key: "s3p3", title: "Cântico e oração", role: "Oração", assignee: pick(5) },
        ],
      },
    ];
  }

  // Reunião de fim de semana
  return [
    {
      heading: "Início",
      tone: "neutral",
      parts: [{ key: "s0p0", title: "Cântico e oração", duration: "5 min", role: "Oração", assignee: pick(0) }],
    },
    {
      heading: "Discurso público",
      tone: "weekend",
      parts: [
        {
          key: "s1p0",
          title: meeting.theme,
          duration: "30 min",
          role: "Orador",
          assignee: meeting.speaker ?? pick(1),
          note: meeting.congregation ? `Congregação: ${meeting.congregation}` : undefined,
        },
      ],
    },
    {
      heading: "A Sentinela",
      tone: "weekend",
      parts: [
        { key: "s2p0", title: "Estudo de A Sentinela", duration: "60 min", role: "Dirigente", assignee: pick(2), helperRole: "Leitor", helper: pick(3) },
      ],
    },
    {
      heading: "Encerramento",
      tone: "neutral",
      parts: [{ key: "s3p0", title: "Cântico e oração", duration: "5 min", role: "Oração", assignee: pick(4) }],
    },
  ];
}
