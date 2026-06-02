import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { EmptyState, PageHeader, Spinner } from "@/components/ui";
import { capitalize, formatDate, relativeDay } from "@/lib/format";
import { dutyKindIcon, dutyKindLabel } from "@/lib/labels";

export default function Duties() {
  const { data, loading } = useAsync(() => dataService.getDuties());

  const sorted = (data ?? [])
    .slice()
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));

  return (
    <div>
      <PageHeader
        title="Deveres"
        subtitle="Responsabilidades designadas"
        icon="duty"
      />

      {loading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState icon="duty" title="Sem deveres designados" />
      ) : (
        <ul className="space-y-2">
          {sorted.map((d) => (
            <li key={d.id} className="card flex items-center gap-3 p-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                <Icon name={dutyKindIcon[d.kind]} className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-semibold text-ink">
                  {dutyKindLabel[d.kind]}
                </p>
                <p className="text-sm text-muted">
                  {capitalize(formatDate(d.date))}
                  {d.time ? ` · ${d.time}` : ""}
                </p>
                {d.note && <p className="text-sm text-muted">{d.note}</p>}
              </div>
              <span className="text-sm font-semibold text-accent">
                {relativeDay(d.date)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
