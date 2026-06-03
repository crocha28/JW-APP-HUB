// Gera reuniões, saídas de pregação e datas de designações a partir da
// configuração inicial da congregação (workspace), para que os horários
// apresentados na app coincidam sempre com o que o administrador definiu.

import type { Assignment, FieldServiceMeeting, Meeting } from "./types";
import type { Workspace } from "./congregation";

/** Devolve a data da n-ésima próxima ocorrência de um dia/hora da semana. */
export function occurrence(weekday: number, time: string, index = 0): Date {
  const [h, m] = time.split(":").map((n) => Number(n));
  const d = new Date();
  d.setHours(h || 0, m || 0, 0, 0);
  let diff = (weekday - d.getDay() + 7) % 7;
  if (diff === 0 && d.getTime() < Date.now()) diff = 7;
  d.setDate(d.getDate() + diff + index * 7);
  return d;
}

const WEEKEND_THEMES = [
  "Como manter a esperança viva?",
  "Lealdade que agrada a Deus",
  "O Reino de Deus já governa!",
  "Aprende com o exemplo de Jesus",
];
const CHAIRMEN = ["João Pereira", "Rui Costa", "Pedro Lima", "Tiago Nunes"];
const SPEAKERS = ["Miguel Sousa", "André Lopes", "Carlos Henriques", "Paulo Reis"];
/** Próximas reuniões (~4 meses por defeito) com os dias/horas configurados. */
export function generateMeetings(ws: Workspace, weeks = 18): Meeting[] {
  const out: Meeting[] = [];
  for (let i = 0; i < weeks; i++) {
    out.push({
      id: `mw-${i}`,
      type: "clm",
      date: occurrence(ws.midweek.weekday, ws.midweek.time, i).toISOString(),
      time: ws.midweek.time,
      theme: "Vida e Ministério Cristão",
      chairman: CHAIRMEN[i % CHAIRMEN.length],
    });
    out.push({
      id: `we-${i}`,
      type: "fim_de_semana",
      date: occurrence(ws.weekend.weekday, ws.weekend.time, i).toISOString(),
      time: ws.weekend.time,
      theme: WEEKEND_THEMES[i % WEEKEND_THEMES.length],
      speaker: SPEAKERS[i % SPEAKERS.length],
    });
  }
  return out.sort((a, b) => +new Date(a.date) - +new Date(b.date));
}

/** Próximas saídas de pregação (várias semanas, uma ocorrência por semana por saída). */
export function generateFieldService(ws: Workspace, weeks = 4): FieldServiceMeeting[] {
  const out: FieldServiceMeeting[] = [];
  ws.outings.forEach((o) => {
    for (let i = 0; i < weeks; i++) {
      out.push({
        id: `fs-${o.id}-${i}`,
        outingId: o.id,
        date: occurrence(o.weekday, o.time, i).toISOString(),
        time: o.time,
        location: o.location,
        type: /banca|praça|p\u00fablico|rua/i.test(o.location)
          ? "testemunho_publico"
          : "grupo",
      });
    }
  });
  return out.sort((a, b) => +new Date(a.date) - +new Date(b.date));
}

/**
 * Ajusta as datas/horas das designações para caírem nos dias de reunião
 * configurados (meio de semana para a CLM; fim de semana para discursos).
 */
export function alignAssignments(ws: Workspace, assignments: Assignment[]): Assignment[] {
  let clmIndex = 0;
  let weekendIndex = 0;
  return assignments.map((a) => {
    if (a.kind === "clm") {
      const date = occurrence(ws.midweek.weekday, ws.midweek.time, clmIndex++);
      return { ...a, date: date.toISOString(), time: ws.midweek.time };
    }
    const date = occurrence(ws.weekend.weekday, ws.weekend.time, weekendIndex);
    if (a.kind === "fim_de_semana") weekendIndex++;
    return { ...a, date: date.toISOString(), time: ws.weekend.time };
  });
}
