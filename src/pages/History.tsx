import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { PageHeader, Spinner } from "@/components/ui";

export default function History() {
  const { data, loading } = useAsync(() => dataService.getHistory());

  const monthsActive = data?.filter((h) => h.participated).length ?? 0;
  const totalStudies = data?.reduce((s, h) => s + h.studies, 0) ?? 0;
  const maxStudies = Math.max(1, ...(data?.map((h) => h.studies) ?? [1]));

  return (
    <div>
      <PageHeader
        title="Histórico de Serviço"
        subtitle="Ano de serviço atual"
        icon="history"
      />

      {loading || !data ? (
        <Spinner />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="card p-4">
              <p className="font-display text-3xl font-bold text-primary">
                {monthsActive}
                <span className="text-lg text-muted">/{data.length}</span>
              </p>
              <p className="text-sm text-muted">Meses com atividade</p>
            </div>
            <div className="card p-4">
              <p className="font-display text-3xl font-bold text-primary">
                {totalStudies}
              </p>
              <p className="text-sm text-muted">Total de estudos</p>
            </div>
          </div>

          <div className="card mt-4 p-4">
            <h2 className="mb-4 font-display text-lg font-semibold text-ink">
              Estudos por mês
            </h2>
            <div
              className="flex items-end justify-between gap-1.5"
              role="img"
              aria-label={`Gráfico de estudos por mês. Total de ${totalStudies} estudos no ano de serviço.`}
            >
              {data.map((h) => (
                <div key={h.month} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-28 w-full items-end">
                    <div
                      className={`w-full rounded-t-lg transition-all ${
                        h.participated ? "bg-primary" : "bg-surface-2"
                      }`}
                      style={{
                        height: `${Math.max(8, (h.studies / maxStudies) * 100)}%`,
                      }}
                      title={`${h.monthLabel}: ${h.studies} estudos`}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-muted">
                    {h.monthLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <h2 className="mb-2 mt-6 font-display text-lg font-semibold text-ink">
            Detalhe mensal
          </h2>
          <ul className="space-y-2">
            {data
              .slice()
              .reverse()
              .map((h) => (
                <li
                  key={h.month}
                  className="card flex items-center justify-between p-3"
                >
                  <span className="font-semibold text-ink">{h.monthLabel}</span>
                  <span className="text-sm text-muted">
                    {h.participated
                      ? `${h.studies} estudo${h.studies === 1 ? "" : "s"}`
                      : "Sem atividade"}
                  </span>
                </li>
              ))}
          </ul>
        </>
      )}
    </div>
  );
}
