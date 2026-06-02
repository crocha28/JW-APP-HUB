import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";
import type { TerritoryStatus } from "@/lib/types";

const tone: Record<TerritoryStatus, "primary" | "warning" | "success"> = {
  ativo: "primary",
  por_devolver: "warning",
  concluido: "success",
};
const label: Record<TerritoryStatus, string> = {
  ativo: "Ativo",
  por_devolver: "Por devolver",
  concluido: "Concluído",
};

export default function AdminTerritories() {
  const { data, loading } = useAsync(() => dataService.getTerritories());

  return (
    <AdminPage title="Territórios" subtitle="Mapas e a quem estão atribuídos.">
      {loading ? (
        <Spinner />
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Código</th>
                  <th className="px-4 py-3 font-semibold">Nome</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Atribuído</th>
                  <th className="px-4 py-3 font-semibold">Devolver até</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((t) => (
                  <tr key={t.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5 font-mono text-ink">{t.code}</td>
                    <td className="px-4 py-2.5 font-semibold text-ink">{t.name}</td>
                    <td className="px-4 py-2.5"><Badge tone={tone[t.status]}>{label[t.status]}</Badge></td>
                    <td className="px-4 py-2.5 text-muted">{formatShort(t.assignedAt)}</td>
                    <td className="px-4 py-2.5 text-muted">{t.dueAt ? formatShort(t.dueAt) : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </AdminPage>
  );
}
