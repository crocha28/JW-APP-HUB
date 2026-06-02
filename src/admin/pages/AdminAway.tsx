import { useMemo, useState } from "react";
import { adminService } from "@/admin/adminService";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, AdminEmpty, Badge, Modal, Panel } from "@/admin/ui";
import { capitalize, formatDate, formatShort } from "@/lib/format";
import type { AwayPeriod } from "@/lib/types";

interface PublisherAway {
  publisherId: string;
  publisherName: string;
  group?: string;
  periods: AwayPeriod[];
}

export default function AdminAway() {
  const { data, loading, setData } = useAsync(() => dataService.getAwayPeriods());
  const { data: publishers } = useAsync(() => adminService.getPublishers());
  const [q, setQ] = useState("");
  const [viewing, setViewing] = useState<PublisherAway | null>(null);

  const byPublisher = useMemo(() => {
    const groupById = new Map((publishers ?? []).map((p) => [p.id, p.group] as const));
    const groupByName = new Map((publishers ?? []).map((p) => [p.name, p.group] as const));
    const map = new Map<string, PublisherAway>();
    for (const period of data ?? []) {
      let entry = map.get(period.publisherId);
      if (!entry) {
        entry = {
          publisherId: period.publisherId,
          publisherName: period.publisherName,
          group:
            groupById.get(period.publisherId) ?? groupByName.get(period.publisherName),
          periods: [],
        };
        map.set(period.publisherId, entry);
      }
      entry.periods.push(period);
    }
    return [...map.values()]
      .map((entry) => ({
        ...entry,
        periods: entry.periods.sort((a, b) => +new Date(a.from) - +new Date(b.from)),
      }))
      .sort((a, b) => a.publisherName.localeCompare(b.publisherName, "pt"));
  }, [data, publishers]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return byPublisher;
    return byPublisher.filter(
      (p) =>
        p.publisherName.toLowerCase().includes(needle) ||
        (p.group?.toLowerCase().includes(needle) ?? false) ||
        p.periods.some((x) => x.reason?.toLowerCase().includes(needle)),
    );
  }, [byPublisher, q]);

  const viewed = viewing
    ? filtered.find((p) => p.publisherId === viewing.publisherId) ?? viewing
    : null;

  async function handleRemove(periodId: string) {
    if (!window.confirm("Remover este período de ausência?")) return;
    const updated = await dataService.removeAwayPeriod(periodId);
    setData(updated);
    if (viewed) {
      const next = updated.filter((x) => x.publisherId === viewed.publisherId);
      if (next.length === 0) setViewing(null);
      else {
        setViewing({
          ...viewed,
          periods: next.sort((a, b) => +new Date(a.from) - +new Date(b.from)),
        });
      }
    }
  }

  return (
    <AdminPage
      title="Períodos de Ausência"
      subtitle="Ausências comunicadas por cada publicador."
    >
      {loading ? (
        <Spinner />
      ) : byPublisher.length === 0 ? (
        <Panel>
          <AdminEmpty icon="away" text="Sem ausências comunicadas." />
        </Panel>
      ) : (
        <>
          <div className="relative mb-4 max-w-md">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Pesquisar publicador, grupo ou motivo…"
              aria-label="Pesquisar ausências"
              className="field-input h-10 min-h-0 w-full pl-9 text-sm"
            />
          </div>

          {filtered.length === 0 ? (
            <Panel className="p-8 text-center text-sm text-muted">Sem resultados.</Panel>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((entry) => (
                <button
                  key={entry.publisherId}
                  type="button"
                  onClick={() => setViewing(entry)}
                  className="rounded-2xl border border-border bg-surface p-5 text-left transition hover:border-primary/40 hover:bg-surface-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-lg font-bold text-ink">
                        {entry.publisherName}
                      </h3>
                      {entry.group && (
                        <p className="mt-0.5 truncate text-sm text-muted">{entry.group}</p>
                      )}
                    </div>
                    <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Badge tone="accent">
                      {entry.periods.length}{" "}
                      {entry.periods.length === 1 ? "período" : "períodos"}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    Próximo: {formatShort(entry.periods[0].from)} –{" "}
                    {formatShort(entry.periods[entry.periods.length - 1].to)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {viewed && (
        <Modal title={viewed.publisherName} onClose={() => setViewing(null)}>
          <div className="space-y-4">
            {viewed.group && (
              <p className="text-sm text-muted">
                <span className="font-semibold text-ink">Grupo:</span> {viewed.group}
              </p>
            )}
            <ul className="divide-y divide-border rounded-xl border border-border">
              {viewed.periods.map((p) => (
                <li key={p.id} className="flex items-start gap-3 p-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon name="away" className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">
                      {capitalize(formatDate(p.from))} – {capitalize(formatDate(p.to))}
                    </p>
                    <p className="text-xs text-muted">
                      {formatShort(p.from)} – {formatShort(p.to)}
                    </p>
                    {p.reason && <p className="mt-1 text-sm text-muted">{p.reason}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemove(p.id)}
                    aria-label="Remover ausência"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Modal>
      )}
    </AdminPage>
  );
}
