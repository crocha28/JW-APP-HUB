import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { capitalize, formatDate } from "@/lib/format";

export default function Schedules() {
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(() => dataService.getMeetings(), [workspaceRevision]);

  const sorted = (data ?? [])
    .slice()
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));

  return (
    <div>
      <PageHeader
        title="Agendas das Reuniões"
        subtitle="Programa de meio de semana e fim de semana"
        icon="calendar"
      />

      {loading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState icon="calendar" title="Sem reuniões agendadas" />
      ) : (
        <ul className="space-y-3">
          {sorted.map((m) => (
            <li key={m.id} className="card p-4">
              <div className="flex items-center justify-between">
                <Chip tone={m.type === "clm" ? "primary" : "accent"}>
                  {m.type === "clm" ? "Vida e Ministério" : "Fim de Semana"}
                </Chip>
                <span className="text-sm font-semibold text-muted">{m.time}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                {m.theme}
              </h3>
              <p className="text-sm text-muted">{capitalize(formatDate(m.date))}</p>
              <div className="mt-2 flex flex-col gap-1 text-sm text-ink">
                {m.chairman && (
                  <span className="flex items-center gap-1.5">
                    <Icon name="user" className="h-4 w-4 text-muted" />
                    Presidente: {m.chairman}
                  </span>
                )}
                {m.speaker && (
                  <span className="flex items-center gap-1.5">
                    <Icon name="speaker" className="h-4 w-4 text-muted" />
                    Orador: {m.speaker}
                    {m.congregation ? ` (${m.congregation})` : ""}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
