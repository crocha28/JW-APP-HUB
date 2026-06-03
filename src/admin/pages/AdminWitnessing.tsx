import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, AdminEmpty, Panel } from "@/admin/ui";
import { mergeFieldServiceAssignment } from "@/lib/fieldServiceAssignments";
import { capitalize, formatDate } from "@/lib/format";

export default function AdminWitnessing() {
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(
    () => dataService.getFieldServiceMeetings(),
    [workspaceRevision],
  );
  const spots = (data ?? [])
    .filter((m) => m.type === "testemunho_publico")
    .map(mergeFieldServiceAssignment);

  return (
    <AdminPage
      title="Testemunho Público"
      subtitle="Reservas de bancas e locais de testemunho."
      actions={
        <button className="btn-primary px-4 text-sm">
          <Icon name="plus" className="h-4 w-4" /> Nova reserva
        </button>
      }
    >
      {loading ? (
        <Spinner />
      ) : spots.length === 0 ? (
        <Panel><AdminEmpty icon="pin" text="Sem reservas agendadas." /></Panel>
      ) : (
        <div className="space-y-2">
          {spots.map((m) => (
            <Panel key={m.id} className="flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <Icon name="pin" className="h-5 w-5" />
              </span>
              <div>
                <p className="font-semibold text-ink">{m.location}</p>
                <p className="text-sm text-muted">
                  {capitalize(formatDate(m.date))} · {m.time}
                  {m.conductor ? ` · ${m.conductor}` : ""}
                </p>
                {m.materialSource && (
                  <p className="text-xs text-muted">Matéria: {m.materialSource}</p>
                )}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
