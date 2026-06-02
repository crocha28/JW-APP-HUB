import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Panel } from "@/admin/ui";
import { capitalize, formatDate } from "@/lib/format";
import { eventKindLabel } from "@/lib/labels";

export default function AdminEvents() {
  const { data, loading } = useAsync(() => dataService.getEvents());
  const sorted = (data ?? []).slice().sort((a, b) => +new Date(a.date) - +new Date(b.date));

  return (
    <AdminPage title="Eventos" subtitle="Atividades especiais da congregação.">
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {sorted.map((e) => (
            <Panel key={e.id} className="p-4">
              <div className="flex items-center justify-between">
                <Badge tone="accent">{eventKindLabel[e.kind]}</Badge>
                <span className="text-xs text-muted">{capitalize(formatDate(e.date))}</span>
              </div>
              <h3 className="mt-2 font-display text-lg font-semibold text-ink">{e.title}</h3>
              {e.location && <p className="text-sm text-muted">{e.location}</p>}
              {e.description && <p className="mt-1 text-sm text-ink">{e.description}</p>}
            </Panel>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
