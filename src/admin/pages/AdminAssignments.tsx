import { useMemo, useState } from "react";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Spinner } from "@/components/ui";
import { AdminEmpty, AdminPage, Badge, Panel } from "@/admin/ui";
import { WeekNavigator } from "@/admin/WeekNavigator";
import {
  addWeeks,
  assignmentsByWeek,
  buildWeeklyAssignments,
  formatRowDate,
  weekBlockForKey,
  weekKeyFromDate,
  weekStartMonday,
  type WeeklyAssignmentRow,
  type WeekBlock,
} from "@/lib/weeklyAssignments";

export default function AdminAssignments() {
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(
    () =>
      Promise.all([dataService.getMeetings(), dataService.getAssignments()]).then(
        ([meetings, assignments]) => ({ meetings, assignments }),
      ),
    [workspaceRevision],
  );

  const weekMap = useMemo(() => {
    if (!data) return new Map<string, WeekBlock>();
    return assignmentsByWeek(buildWeeklyAssignments(data.meetings, data.assignments));
  }, [data]);

  const [cursor, setCursor] = useState(() => weekStartMonday(new Date().toISOString()));

  const weekKey = weekKeyFromDate(cursor);
  const week = weekBlockForKey(weekKey, weekMap);

  return (
    <AdminPage
      title="Designações"
      subtitle="Publicadores designados por semana — meio de semana e fim de semana."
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
            <AssignmentsSection
              title="Meio de semana"
              badge="Meio-semana"
              tone="primary"
              rows={week.midweek}
            />
            <AssignmentsSection
              title="Fim de semana"
              badge="Fim-de-semana"
              tone="accent"
              rows={week.weekend}
            />
          </div>
        </>
      )}
    </AdminPage>
  );
}

function AssignmentsSection({
  title,
  badge,
  tone,
  rows,
}: {
  title: string;
  badge: string;
  tone: "primary" | "accent";
  rows: WeeklyAssignmentRow[];
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <h3 className="font-display text-base font-semibold text-ink">{title}</h3>
        <Badge tone={tone}>{badge}</Badge>
      </div>
      <Panel className="overflow-hidden">
        {rows.length === 0 ? (
          <AdminEmpty icon="user" text="Sem designações nesta semana." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Publicador</th>
                  <th className="px-4 py-3 font-semibold">Parte</th>
                  <th className="px-4 py-3 font-semibold">Secção</th>
                  <th className="px-4 py-3 font-semibold">Tema</th>
                  <th className="px-4 py-3 font-semibold">Data</th>
                  <th className="px-4 py-3 font-semibold">Com</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5 font-semibold text-ink">{row.publisher}</td>
                    <td className="px-4 py-2.5 text-ink">{row.part}</td>
                    <td className="px-4 py-2.5 text-muted">{row.section}</td>
                    <td className="px-4 py-2.5 text-muted">{row.theme ?? "—"}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-muted">
                      {formatRowDate(row.date)}
                      {row.time ? ` · ${row.time}` : ""}
                    </td>
                    <td className="px-4 py-2.5 text-ink">{row.helper ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
