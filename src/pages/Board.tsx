import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { capitalize, formatDate } from "@/lib/format";
import { boardKindIcon, boardKindLabel } from "@/lib/labels";

export default function Board() {
  const { data, loading } = useAsync(() => dataService.getBoard());

  const sorted = (data ?? [])
    .slice()
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));

  return (
    <div>
      <PageHeader
        title="Quadro de Informações"
        subtitle="Anúncios, cartas e documentos"
        icon="board"
      />

      {loading ? (
        <Spinner />
      ) : sorted.length === 0 ? (
        <EmptyState icon="board" title="Sem informações novas" />
      ) : (
        <ul className="space-y-3">
          {sorted.map((b) => (
            <li key={b.id} className="card overflow-hidden">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon name={boardKindIcon[b.kind]} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Chip tone="neutral">{boardKindLabel[b.kind]}</Chip>
                      <span className="text-xs text-muted">
                        {capitalize(formatDate(b.date))}
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold text-ink">{b.title}</h3>
                    {b.summary && (
                      <p className="text-sm text-muted">{b.summary}</p>
                    )}
                  </div>
                  {(b.body || b.fileName) && (
                    <Icon
                      name="chevron"
                      className="h-5 w-5 shrink-0 text-muted transition group-open:rotate-90"
                    />
                  )}
                </summary>

                {(b.body || b.fileName) && (
                  <div className="border-t border-border px-4 pb-4 pt-3">
                    {b.body && <p className="text-sm text-ink">{b.body}</p>}
                    {b.fileName && (
                      <a
                        href="#"
                        className="btn-ghost mt-3 w-full"
                        aria-label={`Abrir documento ${b.fileName}`}
                      >
                        <Icon name="doc" className="h-5 w-5 text-primary" />
                        {b.fileName}
                      </a>
                    )}
                  </div>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
