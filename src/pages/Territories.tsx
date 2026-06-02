import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { formatShort } from "@/lib/format";
import type { TerritoryStatus } from "@/lib/types";

const statusChip: Record<TerritoryStatus, { label: string; tone: "primary" | "warning" | "success" }> = {
  ativo: { label: "Ativo", tone: "primary" },
  por_devolver: { label: "Por devolver", tone: "warning" },
  concluido: { label: "Concluído", tone: "success" },
};

export default function Territories() {
  const { data, loading, setData } = useAsync(() => dataService.getTerritories());

  async function ret(id: string) {
    const updated = await dataService.returnTerritory(id);
    setData(updated);
  }

  return (
    <div>
      <PageHeader
        title="Territórios"
        subtitle="Mapas designados a ti"
        icon="territory"
      />

      {loading ? (
        <Spinner />
      ) : (data?.length ?? 0) === 0 ? (
        <EmptyState icon="territory" title="Sem territórios designados" />
      ) : (
        <ul className="space-y-3">
          {data!.map((t) => {
            const s = statusChip[t.status];
            return (
              <li key={t.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      {t.code}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-ink">
                      {t.name}
                    </h3>
                  </div>
                  <Chip tone={s.tone}>{s.label}</Chip>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-sm text-muted">
                  <span className="flex items-center gap-1.5">
                    <Icon name="calendar" className="h-4 w-4" />
                    Desde {formatShort(t.assignedAt)}
                  </span>
                  {t.dueAt && (
                    <span className="flex items-center gap-1.5">
                      <Icon name="clock" className="h-4 w-4" />
                      Devolver até {formatShort(t.dueAt)}
                    </span>
                  )}
                </div>

                {t.status !== "concluido" && (
                  <div className="mt-3 flex gap-2">
                    <button className="btn-ghost flex-1">
                      <Icon name="pin" className="h-5 w-5 text-primary" />
                      Ver mapa
                    </button>
                    <button onClick={() => ret(t.id)} className="btn-primary flex-1">
                      <Icon name="check" className="h-5 w-5" />
                      Devolver
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
