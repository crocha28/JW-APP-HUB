import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";
import type { LiteratureStatus } from "@/lib/types";

const tone: Record<LiteratureStatus, "warning" | "primary" | "success"> = {
  pedido: "warning",
  preparado: "primary",
  entregue: "success",
};
const label: Record<LiteratureStatus, string> = {
  pedido: "Pedido",
  preparado: "Preparado",
  entregue: "Entregue",
};

export default function AdminLiterature() {
  const { data, loading } = useAsync(() => dataService.getLiterature());

  return (
    <AdminPage title="Publicações" subtitle="Pedidos de literatura dos publicadores.">
      {loading ? (
        <Spinner />
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Qtd.</th>
                  <th className="px-4 py-3 font-semibold">Idioma</th>
                  <th className="px-4 py-3 font-semibold">Pedido em</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((l) => (
                  <tr key={l.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5 font-semibold text-ink">{l.item}</td>
                    <td className="px-4 py-2.5 text-ink">{l.quantity}</td>
                    <td className="px-4 py-2.5 text-muted">{l.language}</td>
                    <td className="px-4 py-2.5 text-muted">{formatShort(l.requestedAt)}</td>
                    <td className="px-4 py-2.5"><Badge tone={tone[l.status]}>{label[l.status]}</Badge></td>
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
