import { useMemo, useState } from "react";
import { dataService } from "@/lib/dataService";
import { adminService } from "@/admin/adminService";
import { useWol } from "@/context/WolContext";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Spinner } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { AdminEmpty, AdminPage, Badge, Modal, Panel } from "@/admin/ui";
import { WeekNavigator } from "@/admin/WeekNavigator";
import { capitalize, formatDate } from "@/lib/format";
import { buildMeetingProgram, type ProgramPart, type SectionTone } from "@/lib/meetingProgram";
import { addWeeks, filterByWeek, weekStartMonday } from "@/lib/weeklyAssignments";
import { PersonSelect } from "@/admin/fields";
import {
  countAssignmentSlots,
  getMeetingAssignments,
  setPartAssignment,
  type PartAssignment,
} from "@/lib/meetingAssignments";
import type { Meeting } from "@/lib/types";

export default function AdminMeetings() {
  const { ready: wolReady, loading: wolLoading } = useWol();
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(() => dataService.getMeetings(), [wolReady, workspaceRevision]);
  const [selected, setSelected] = useState<Meeting | null>(null);
  const [cursor, setCursor] = useState(() => weekStartMonday(new Date().toISOString()));

  const byDate = (a: Meeting, b: Meeting) => +new Date(a.date) - +new Date(b.date);
  const inWeek = filterByWeek(data ?? [], cursor);
  const midweek = inWeek.filter((m) => m.type === "clm").sort(byDate);
  const weekend = inWeek.filter((m) => m.type === "fim_de_semana").sort(byDate);

  return (
    <AdminPage
      title="Reuniões"
      subtitle={
        wolLoading
          ? "A carregar matérias da Biblioteca Online (WOL)…"
          : "Programa de meio de semana e fim de semana — matérias da WOL."
      }
    >
      {loading ? (
        <Spinner />
      ) : (
        <>
          <WeekNavigator
            start={cursor}
            onPrev={() => setCursor((c) => addWeeks(c, -1))}
            onNext={() => setCursor((c) => addWeeks(c, 1))}
          />
          <div className="mt-6 flex flex-col gap-8">
            <MeetingsSection
              title="Reuniões de meio de semana"
              roleLabel="Presidente"
              tone="primary"
              badge="Meio-semana"
              meetings={midweek}
              onSelect={setSelected}
            />
            <MeetingsSection
              title="Reuniões de fim de semana"
              roleLabel="Orador"
              tone="accent"
              badge="Fim-de-semana"
              meetings={weekend}
              onSelect={setSelected}
            />
          </div>
        </>
      )}

      {selected && (
        <Modal
          title={`${selected.theme} · ${capitalize(formatDate(selected.date))}`}
          wide
          onClose={() => setSelected(null)}
        >
          <MeetingProgram meeting={selected} />
        </Modal>
      )}
    </AdminPage>
  );
}

function MeetingsSection({
  title,
  roleLabel,
  tone,
  badge,
  meetings,
  onSelect,
}: {
  title: string;
  roleLabel: string;
  tone: "primary" | "accent";
  badge: string;
  meetings: Meeting[];
  onSelect: (m: Meeting) => void;
}) {
  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        <Badge tone={tone}>{badge}</Badge>
      </div>
      <Panel className="overflow-hidden">
        {meetings.length === 0 ? (
          <AdminEmpty icon="calendar" text="Sem reuniões nesta semana." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Tema</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 font-semibold">Hora</th>
                  <th className="px-4 py-3 font-semibold">{roleLabel}</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {meetings.map((m) => {
                  const program = buildMeetingProgram(m);
                  const allParts = program.flatMap((s) => s.parts);
                  const defaults: Record<string, PartAssignment> = {};
                  for (const p of allParts) {
                    defaults[p.key] = { assignee: p.assignee, helper: p.helper };
                  }
                  const { filled, total } = countAssignmentSlots(m.id, allParts, defaults);
                  const complete = filled === total;

                  return (
                  <tr
                    key={m.id}
                    onClick={() => onSelect(m)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelect(m);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Ver programação de ${m.theme}`}
                    className="cursor-pointer border-t border-border hover:bg-surface-2 focus:bg-surface-2"
                  >
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-ink">{m.theme}</p>
                      {m.type === "fim_de_semana" && m.watchtowerStudy && m.watchtowerStudy !== m.theme && (
                        <p className="mt-0.5 text-xs text-muted">Sentinela: {m.watchtowerStudy}</p>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-muted">{capitalize(formatDate(m.date))}</td>
                    <td className="px-4 py-2.5 text-muted">{m.time}</td>
                    <td className="px-4 py-2.5 text-ink">{m.chairman ?? m.speaker ?? "—"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Badge tone={complete ? "success" : "warning"}>
                          {filled}/{total}
                        </Badge>
                        <Icon name="chevron" className="h-4 w-4 text-muted" />
                      </div>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </section>
  );
}

const TONE_CLASS: Record<SectionTone, string> = {
  treasures: "bg-primary-soft text-primary",
  ministry: "bg-warning/15 text-warning",
  living: "bg-success/15 text-success",
  weekend: "bg-accent-soft text-accent",
  neutral: "bg-surface-2 text-muted",
};

function MeetingProgram({ meeting }: { meeting: Meeting }) {
  const sections = useMemo(() => buildMeetingProgram(meeting), [meeting]);
  const { data: publishers, loading: loadingPublishers } = useAsync(() =>
    adminService.getPublishers(),
  );
  const names = useMemo(
    () => (publishers ?? []).map((p) => p.name).sort((a, b) => a.localeCompare(b, "pt")),
    [publishers],
  );

  // Estado local das designações: partKey -> { assignee, helper }.
  // Inicia com as sugestões do programa, sobreposto pelas escolhas guardadas.
  const [values, setValues] = useState<Record<string, PartAssignment>>(() => {
    const stored = getMeetingAssignments(meeting.id);
    const initial: Record<string, PartAssignment> = {};
    for (const section of sections) {
      for (const part of section.parts) {
        initial[part.key] = {
          assignee: stored[part.key]?.assignee ?? part.assignee,
          helper: stored[part.key]?.helper ?? part.helper,
        };
      }
    }
    return initial;
  });

  function update(partKey: string, patch: PartAssignment) {
    setValues((prev) => {
      const next = { ...prev[partKey], ...patch };
      const merged = { ...prev, [partKey]: next };
      return merged;
    });
    setPartAssignment(meeting.id, partKey, patch);
  }

  const allParts = sections.flatMap((s) => s.parts);
  const { filled, total } = countAssignmentSlots(meeting.id, allParts, values);
  const complete = filled === total;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="clock" className="h-4 w-4" /> {meeting.time}
        </span>
        <span aria-hidden="true">·</span>
        <Badge tone={meeting.type === "clm" ? "primary" : "accent"}>
          {meeting.type === "clm" ? "Meio-semana" : "Fim-de-semana"}
        </Badge>
        <Badge tone={complete ? "success" : "warning"}>
          {complete ? "Programa completo" : `${filled} de ${total} designados`}
        </Badge>
        {meeting.wolUrl && (
          <a
            href={meeting.wolUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-xs font-semibold text-primary hover:underline"
          >
            Ver na WOL
          </a>
        )}
      </div>

      {sections.map((section) => (
        <section key={section.heading}>
          <h3
            className={`mb-2 inline-block rounded-md px-2.5 py-1 text-xs font-semibold uppercase tracking-wide ${TONE_CLASS[section.tone]}`}
          >
            {section.heading}
          </h3>
          <ul className="divide-y divide-border rounded-xl border border-border">
            {section.parts.map((part) => (
              <PartRow
                key={part.key}
                part={part}
                value={values[part.key] ?? {}}
                names={names}
                loadingNames={loadingPublishers}
                onChange={(patch) => update(part.key, patch)}
              />
            ))}
          </ul>
        </section>
      ))}

      <p className="text-xs text-muted">
        As designações são guardadas automaticamente neste dispositivo.
      </p>
    </div>
  );
}

function PartRow({
  part,
  value,
  names,
  loadingNames,
  onChange,
}: {
  part: ProgramPart;
  value: PartAssignment;
  names: string[];
  loadingNames: boolean;
  onChange: (patch: PartAssignment) => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
      {part.duration && (
        <span className="w-12 shrink-0 text-xs font-semibold tabular-nums text-muted">
          {part.duration}
        </span>
      )}
      <div className="min-w-[8rem] flex-1">
        <p className="font-medium leading-snug text-ink">{part.title}</p>
        {part.note && <p className="mt-0.5 text-xs text-muted">{part.note}</p>}
      </div>
      <div className="flex shrink-0 flex-wrap items-end justify-end gap-2 sm:ml-auto">
        <PersonSelect
          label={part.role ?? "Responsável"}
          value={value.assignee ?? ""}
          names={names}
          loading={loadingNames}
          onChange={(v) => onChange({ assignee: v })}
        />
        {part.helperRole && (
          <PersonSelect
            label={part.helperRole}
            value={value.helper ?? ""}
            names={names}
            loading={loadingNames}
            onChange={(v) => onChange({ helper: v })}
          />
        )}
      </div>
    </li>
  );
}
