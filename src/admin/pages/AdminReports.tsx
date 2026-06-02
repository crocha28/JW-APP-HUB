import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";

export default function AdminReports() {
  const { data, loading } = useAsync(() => dataService.getReports());

  return (
    <AdminPage title="Relatórios de Serviço" subtitle="Relatórios mensais submetidos pelos publicadores.">
      {loading ? (
        <Spinner />
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Mês</th>
                  <th className="px-4 py-3 font-semibold">Participou</th>
                  <th className="px-4 py-3 font-semibold">Estudos</th>
                  <th className="px-4 py-3 font-semibold">Horas</th>
                  <th className="px-4 py-3 font-semibold">Submetido</th>
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((r) => (
                  <tr key={r.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5 font-semibold text-ink">{r.monthLabel}</td>
                    <td className="px-4 py-2.5">
                      <Badge tone={r.participated ? "success" : "neutral"}>
                        {r.participated ? "Sim" : "Não"}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-ink">{r.studies}</td>
                    <td className="px-4 py-2.5 text-ink">{r.pioneer ? (r.hours ?? 0) : "—"}</td>
                    <td className="px-4 py-2.5 text-muted">
                      {r.submittedAt ? formatShort(r.submittedAt) : "—"}
                    </td>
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
