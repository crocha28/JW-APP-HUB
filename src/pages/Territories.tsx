import { useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import {
  TerritoryPhotoModal,
  TerritoryPhotoThumb,
} from "@/components/territory/TerritoryPhoto";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { formatShort } from "@/lib/format";
import type { Territory, TerritoryStatus } from "@/lib/types";

const statusChip: Record<
  Exclude<TerritoryStatus, "disponivel">,
  { label: string; tone: "primary" | "warning" | "success" }
> = {
  ativo: { label: "Ativo", tone: "primary" },
  por_devolver: { label: "Por devolver", tone: "warning" },
  concluido: { label: "Concluído", tone: "success" },
};

export default function Territories() {
  const { user } = useAuth();
  const { data, loading, setData } = useAsync(() => dataService.getTerritories());
  const [viewingPhoto, setViewingPhoto] = useState<Territory | null>(null);

  const mine = useMemo(() => {
    const name = user?.name?.trim();
    return (data ?? []).filter(
      (t) =>
        (t.status === "ativo" || t.status === "por_devolver") &&
        (!name || !t.assignedTo || t.assignedTo === name),
    );
  }, [data, user?.name]);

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
      ) : mine.length === 0 ? (
        <EmptyState icon="territory" title="Sem territórios designados" />
      ) : (
        <ul className="space-y-3">
          {mine.map((t) => {
            const s = statusChip[t.status as keyof typeof statusChip];
            return (
              <li key={t.id} className="card overflow-hidden p-0">
                {t.photoData && (
                  <button
                    type="button"
                    onClick={() => setViewingPhoto(t)}
                    className="block w-full border-b border-border"
                  >
                    <img
                      src={t.photoData}
                      alt={`Mapa ${t.code}`}
                      className="max-h-48 w-full object-cover"
                    />
                  </button>
                )}
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    {!t.photoData && (
                      <TerritoryPhotoThumb territory={t} size="md" />
                    )}
                    <div className="min-w-0 flex-1">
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
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                    {t.assignedAt && (
                      <span className="flex items-center gap-1.5">
                        <Icon name="calendar" className="h-4 w-4" />
                        Desde {formatShort(t.assignedAt)}
                      </span>
                    )}
                    {t.dueAt && (
                      <span className="flex items-center gap-1.5">
                        <Icon name="clock" className="h-4 w-4" />
                        Devolver até {formatShort(t.dueAt)}
                      </span>
                    )}
                  </div>

                  {(t.status === "ativo" || t.status === "por_devolver") && (
                    <div className="mt-3 flex gap-2">
                      {t.photoData && (
                        <button
                          type="button"
                          onClick={() => setViewingPhoto(t)}
                          className="btn-ghost flex-1"
                        >
                          <Icon name="eye" className="h-5 w-5 text-primary" />
                          Ver foto
                        </button>
                      )}
                      {t.mapUrl && (
                        <a
                          href={t.mapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-ghost flex-1"
                        >
                          <Icon name="pin" className="h-5 w-5 text-primary" />
                          Ligação
                        </a>
                      )}
                      <button onClick={() => ret(t.id)} className="btn-primary flex-1">
                        <Icon name="check" className="h-5 w-5" />
                        Devolver
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {viewingPhoto?.photoData && (
        <TerritoryPhotoModal territory={viewingPhoto} onClose={() => setViewingPhoto(null)} />
      )}
    </div>
  );
}
