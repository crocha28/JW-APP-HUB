import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, Panel } from "@/admin/ui";
import { capitalize, formatDate } from "@/lib/format";
import { dutyKindIcon, dutyKindLabel } from "@/lib/labels";

export default function AdminDuties() {
  const { data, loading } = useAsync(() => dataService.getDuties());
  const sorted = (data ?? []).slice().sort((a, b) => +new Date(a.date) - +new Date(b.date));

  return (
    <AdminPage title="Tarefas" subtitle="Deveres: indicadores, som, limpeza e mais.">
      {loading ? (
        <Spinner />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((d) => (
            <Panel key={d.id} className="flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Icon name={dutyKindIcon[d.kind]} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-ink">{dutyKindLabel[d.kind]}</p>
                <p className="text-sm text-muted">
                  {capitalize(formatDate(d.date))}
                  {d.time ? ` · ${d.time}` : ""}
                </p>
                {d.note && <p className="text-xs text-muted">{d.note}</p>}
              </div>
            </Panel>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
