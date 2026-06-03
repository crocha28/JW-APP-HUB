import { useMemo, useState } from "react";
import { dataService } from "@/lib/dataService";
import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Spinner } from "@/components/ui";
import { AdminEmpty, AdminPage, Badge, Panel } from "@/admin/ui";
import { WeekNavigator } from "@/admin/WeekNavigator";
import { MaterialSourceField, PersonSelect } from "@/admin/fields";
import { getWorkspace } from "@/lib/congregation";
import { addWeeks, filterByWeek, weekStartMonday } from "@/lib/weeklyAssignments";
import {
  getFieldServiceAssignment,
  setFieldServiceAssignment,
} from "@/lib/fieldServiceAssignments";
import { groupFieldServiceMeetings } from "@/lib/fieldServiceGroups";
import { capitalize, formatDate } from "@/lib/format";
import type { FieldServiceMeeting } from "@/lib/types";

export default function AdminFieldService() {
  const workspace = getWorkspace();
  const workspaceRevision = useWorkspaceRevision();
  const { data: meetings, loading } = useAsync(
    () => dataService.getFieldServiceMeetings(),
    [workspaceRevision],
  );
  const { data: publishers, loading: loadingPublishers } = useAsync(() =>
    adminService.getPublishers(),
  );
  const [, refresh] = useState(0);
  const [cursor, setCursor] = useState(() => weekStartMonday(new Date().toISOString()));

  const names = useMemo(
    () => (publishers ?? []).map((p) => p.name).sort((a, b) => a.localeCompare(b, "pt")),
    [publishers],
  );

  const groups = useMemo(() => {
    const inWeek = filterByWeek(meetings ?? [], cursor);
    return groupFieldServiceMeetings(inWeek, workspace?.outings ?? []);
  }, [meetings, workspace?.outings, cursor]);

  return (
    <AdminPage
      title="Saídas ao Campo"
      subtitle={
        workspace
          ? "Com base nas saídas definidas na configuração da congregação."
          : "Designa o dirigente e a fonte de matéria de cada saída."
      }
    >
      {loading ? (
        <Spinner />
      ) : !workspace?.outings.length && groups.length === 0 ? (
        <Panel className="p-8">
          <AdminEmpty
            icon="service"
            text="Configure as saídas de pregação nas definições da congregação (no primeiro acesso ou em Definições)."
          />
        </Panel>
      ) : groups.length === 0 ? (
        <Panel className="p-8">
          <AdminEmpty icon="service" text="Nenhuma saída agendada." />
        </Panel>
      ) : (
        <>
          <WeekNavigator
            start={cursor}
            onPrev={() => setCursor((c) => addWeeks(c, -1))}
            onNext={() => setCursor((c) => addWeeks(c, 1))}
          />
          <div className="mt-6 space-y-8">
          {groups.map((group) => (
            <section key={group.key}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <h2 className="font-display text-lg font-semibold text-ink">{group.label}</h2>
                <Badge tone={group.meetings[0]?.type === "testemunho_publico" ? "accent" : "primary"}>
                  {group.meetings[0]?.type === "testemunho_publico" ? "Testemunho público" : "Grupo"}
                </Badge>
              </div>
              <Panel className="overflow-hidden">
                {group.meetings.length === 0 ? (
                  <AdminEmpty icon="calendar" text="Sem saídas nesta semana." />
                ) : (
                  <ul className="divide-y divide-border">
                    {group.meetings.map((m) => (
                      <OutingOccurrenceRow
                        key={`${m.id}-${refresh}`}
                        meeting={m}
                        names={names}
                        loadingNames={loadingPublishers}
                        onSaved={() => refresh((n) => n + 1)}
                      />
                    ))}
                  </ul>
                )}
              </Panel>
            </section>
          ))}
          </div>
        </>
      )}
      <p className="mt-6 text-xs text-muted">
        Os horários e locais vêm das saídas configuradas no início. As designações são guardadas
        automaticamente neste dispositivo.
      </p>
    </AdminPage>
  );
}

function OutingOccurrenceRow({
  meeting,
  names,
  loadingNames,
  onSaved,
}: {
  meeting: FieldServiceMeeting;
  names: string[];
  loadingNames: boolean;
  onSaved: () => void;
}) {
  const stored = getFieldServiceAssignment(meeting.id);
  const [conductor, setConductor] = useState(stored.conductor ?? meeting.conductor ?? "");
  const [material, setMaterial] = useState(stored.materialSource ?? "");

  function save(patch: { conductor?: string; materialSource?: string }) {
    const next = {
      conductor: patch.conductor !== undefined ? patch.conductor : conductor,
      materialSource:
        patch.materialSource !== undefined ? patch.materialSource : material,
    };
    if (patch.conductor !== undefined) setConductor(patch.conductor);
    if (patch.materialSource !== undefined) setMaterial(patch.materialSource);
    setFieldServiceAssignment(meeting.id, next);
    onSaved();
  }

  const complete = Boolean(conductor && material);

  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
      <div className="min-w-[10rem] flex-1">
        <p className="font-semibold text-ink">{capitalize(formatDate(meeting.date))}</p>
        <p className="text-sm text-muted">
          {meeting.time} · {meeting.location}
        </p>
      </div>
      <Badge tone={complete ? "success" : "warning"}>
        {complete ? "Completo" : "Por completar"}
      </Badge>
      <div className="flex w-full flex-wrap items-end justify-end gap-2 sm:ml-auto sm:w-auto">
        <PersonSelect
          label="Dirigente"
          value={conductor}
          names={names}
          loading={loadingNames}
          onChange={(v) => save({ conductor: v })}
        />
        <MaterialSourceField
          value={material}
          onChange={(v) => save({ materialSource: v })}
        />
      </div>
    </li>
  );
}
