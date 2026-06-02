import { useMemo, useState } from "react";
import { adminService } from "@/admin/adminService";
import { dataService } from "@/lib/dataService";
import { formatShort } from "@/lib/format";
import {
  addMonths,
  buildReportsByGroup,
  currentMonthKey,
  formatMonthNavLabel,
  isPioneerPublisher,
  publishersForMonthlyRoster,
} from "@/lib/serviceReports";
import { STATUS_LABEL, type AdminPublisher } from "@/admin/adminTypes";
import type { FieldServiceReport } from "@/lib/types";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { ServiceReportForm } from "@/components/ServiceReportForm";
import { Spinner } from "@/components/ui";
import { MonthNavigator } from "@/admin/MonthNavigator";
import { AdminEmpty, AdminPage, Badge, Modal, Panel } from "@/admin/ui";

type EditTarget = {
  publisher: AdminPublisher;
  report: FieldServiceReport | null;
};

export default function AdminReports() {
  const { data: publishers, loading: loadingPublishers } = useAsync(() =>
    adminService.getPublishers(),
  );
  const {
    data: reports,
    loading: loadingReports,
    setData: setReports,
  } = useAsync(() => dataService.getReports());
  const { data: serviceGroups, loading: loadingGroups } = useAsync(() =>
    dataService.getServiceGroups(),
  );

  const [month, setMonth] = useState(currentMonthKey);
  const [editing, setEditing] = useState<EditTarget | null>(null);

  const sections = useMemo(
    () =>
      buildReportsByGroup(
        publishers ?? [],
        reports ?? [],
        month,
        serviceGroups ?? [],
      ),
    [publishers, reports, month, serviceGroups],
  );

  const roster = useMemo(
    () => publishersForMonthlyRoster(publishers ?? []),
    [publishers],
  );

  const submittedCount = useMemo(() => {
    const ids = new Set(
      (reports ?? []).filter((r) => r.month === month).map((r) => r.publisherId),
    );
    return ids.size;
  }, [reports, month]);

  const loading = loadingPublishers || loadingReports || loadingGroups;
  const monthLabel = formatMonthNavLabel(month);

  async function handleSave(
    target: EditTarget,
    values: {
      participated: boolean;
      pioneer: boolean;
      hours?: number;
      studies: number;
      notes?: string;
    },
  ) {
    const updated = await dataService.upsertServiceReport({
      id: target.report?.id,
      publisherId: target.publisher.id,
      publisherName: target.publisher.name,
      group: target.publisher.group ?? "Sem grupo",
      month,
      monthLabel,
      ...values,
    });
    setReports(updated);
    setEditing(null);
  }

  return (
    <AdminPage
      title="Relatórios de Serviço"
      subtitle="Relatório mensal de cada publicador, organizado por grupo."
    >
      {loading ? (
        <Spinner />
      ) : (
        <>
          <MonthNavigator
            month={month}
            onPrev={() => setMonth((m) => addMonths(m, -1))}
            onNext={() => setMonth((m) => addMonths(m, 1))}
          />
          <Panel className="mb-4 mt-6 flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm text-muted">
              {submittedCount} de {roster.length} publicadores submeteram
            </p>
            <div className="flex flex-wrap gap-2">
              <Badge tone={submittedCount === roster.length ? "success" : "warning"}>
                {submittedCount === roster.length ? "Completo" : "Em curso"}
              </Badge>
              <Badge tone="neutral">{sections.length} grupos</Badge>
            </div>
          </Panel>

          {sections.length === 0 ? (
            <AdminEmpty
              icon="report"
              text="Não há publicadores ativos para mostrar neste mês."
            />
          ) : (
            <div className="space-y-6">
              {sections.map((section) => (
                <section key={section.groupName} aria-labelledby={`group-${section.groupName}`}>
                  <div
                    id={`group-${section.groupName}`}
                    className="mb-2 flex flex-wrap items-end justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-soft text-primary">
                        <Icon name="group" className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="font-display text-lg font-semibold text-ink">
                          {section.groupName}
                        </h2>
                        {(section.overseer || section.assistant) && (
                          <p className="text-xs text-muted">
                            {section.overseer && (
                              <>
                                Superintendente:{" "}
                                <span className="font-medium text-ink">{section.overseer}</span>
                              </>
                            )}
                            {section.overseer && section.assistant && " · "}
                            {section.assistant && (
                              <>
                                Assistente:{" "}
                                <span className="font-medium text-ink">{section.assistant}</span>
                              </>
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-muted">
                      {section.rows.filter((r) => r.report).length} / {section.rows.length}{" "}
                      submetidos
                    </span>
                  </div>

                  <Panel className="overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                            <th className="px-4 py-3 font-semibold">Publicador</th>
                            <th className="px-4 py-3 font-semibold">Estado</th>
                            <th className="px-4 py-3 font-semibold">Participou</th>
                            <th className="px-4 py-3 font-semibold">Estudos</th>
                            <th className="px-4 py-3 font-semibold">Horas</th>
                            <th className="px-4 py-3 font-semibold">Submissão</th>
                            <th className="px-4 py-3 font-semibold">
                              <span className="sr-only">Ações</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {section.rows.map(({ publisher, report }) => (
                            <tr
                              key={publisher.id}
                              className="border-t border-border hover:bg-surface-2"
                            >
                              <td className="px-4 py-2.5">
                                <p className="font-semibold text-ink">{publisher.name}</p>
                                {report?.notes && (
                                  <p
                                    className="mt-0.5 max-w-xs truncate text-xs text-muted"
                                    title={report.notes}
                                  >
                                    {report.notes}
                                  </p>
                                )}
                              </td>
                              <td className="px-4 py-2.5">
                                <span className="text-xs text-muted">
                                  {STATUS_LABEL[publisher.status]}
                                </span>
                              </td>
                              <td className="px-4 py-2.5">
                                {!report ? (
                                  <Badge tone="warning">Por submeter</Badge>
                                ) : (
                                  <Badge tone={report.participated ? "success" : "neutral"}>
                                    {report.participated ? "Sim" : "Não"}
                                  </Badge>
                                )}
                              </td>
                              <td className="px-4 py-2.5 text-ink">
                                {report ? report.studies : "—"}
                              </td>
                              <td className="px-4 py-2.5 text-ink">
                                {report?.pioneer ? (report.hours ?? 0) : "—"}
                              </td>
                              <td className="px-4 py-2.5 text-muted">
                                {report?.submittedAt ? formatShort(report.submittedAt) : "—"}
                              </td>
                              <td className="px-4 py-2.5">
                                <button
                                  type="button"
                                  onClick={() => setEditing({ publisher, report })}
                                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
                                  aria-label={
                                    report
                                      ? `Editar relatório de ${publisher.name}`
                                      : `Registar relatório de ${publisher.name}`
                                  }
                                >
                                  <Icon name="edit" className="h-4 w-4" />
                                  {report ? "Editar" : "Registar"}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Panel>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      {editing && (
        <Modal
          title={
            editing.report
              ? `Editar relatório — ${editing.publisher.name}`
              : `Registar relatório — ${editing.publisher.name}`
          }
          onClose={() => setEditing(null)}
        >
          <ServiceReportForm
            monthLabel={monthLabel}
            initial={
              editing.report
                ? {
                    participated: editing.report.participated,
                    pioneer: editing.report.pioneer,
                    hours: editing.report.hours,
                    studies: editing.report.studies,
                    notes: editing.report.notes,
                  }
                : null
            }
            defaultPioneer={isPioneerPublisher(editing.publisher.status)}
            submitLabel={editing.report ? "Guardar alterações" : "Guardar relatório"}
            notesPlaceholder="Notas internas ou observações do publicador…"
            onCancel={() => setEditing(null)}
            onSubmit={(values) => handleSave(editing, values)}
          />
        </Modal>
      )}
    </AdminPage>
  );
}
