import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { capitalize, formatDate, relativeDay } from "@/lib/format";
import { eventKindLabel } from "@/lib/labels";

export default function Events() {
  const { data, loading } = useAsync(() => dataService.getEvents());

  const sorted = (data ?? [])
    .slice()
    .sort((a, b) => +new Date(a.date) - +new Date(b.date));

  return (
    <div>
      <PageHeader
        title="Eventos"
        subtitle="Atividades e datas a recordar"
        icon="event"
      />

      {loading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState icon="event" title="Sem eventos agendados" />
      ) : (
        <ul className="space-y-3">
          {sorted.map((e) => (
            <li key={e.id} className="card overflow-hidden">
              <div className="flex">
                <div className="flex w-20 shrink-0 flex-col items-center justify-center bg-primary-soft py-4 text-primary">
                  <span className="text-xs font-semibold uppercase">
                    {new Date(e.date).toLocaleDateString("pt-PT", { month: "short" })}
                  </span>
                  <span className="font-display text-3xl font-bold leading-none">
                    {new Date(e.date).toLocaleDateString("pt-PT", { day: "2-digit" })}
                  </span>
                </div>
                <div className="min-w-0 flex-1 p-4">
                  <Chip tone="accent">{eventKindLabel[e.kind]}</Chip>
                  <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                    {e.title}
                  </h3>
                  <div className="mt-1 space-y-1 text-sm text-muted">
                    <p className="flex items-center gap-1.5">
                      <Icon name="clock" className="h-4 w-4" />
                      {capitalize(formatDate(e.date))}
                      {e.endDate
                        ? ` – ${formatDate(e.endDate)}`
                        : e.time
                          ? ` · ${e.time}`
                          : ""}
                    </p>
                    {e.location && (
                      <p className="flex items-center gap-1.5">
                        <Icon name="pin" className="h-4 w-4" />
                        {e.location}
                      </p>
                    )}
                  </div>
                  {e.description && (
                    <p className="mt-2 text-sm text-ink">{e.description}</p>
                  )}
                  <p className="mt-2 text-xs font-semibold text-accent">
                    {relativeDay(e.date)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
