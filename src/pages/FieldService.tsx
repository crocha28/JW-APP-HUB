import { Link } from "react-router-dom";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Icon, type IconName } from "@/components/Icon";
import { Chip, PageHeader, SectionTitle, Spinner } from "@/components/ui";
import { mergeFieldServiceAssignment } from "@/lib/fieldServiceAssignments";
import { capitalize, formatDate, relativeDay } from "@/lib/format";
import { currentMonthKey } from "@/lib/serviceReports";

const links: { to: string; label: string; desc: string; icon: IconName }[] = [
  {
    to: "/servico/relatorio",
    label: "Submeter relatório",
    desc: "Envia o teu relatório mensal",
    icon: "report",
  },
  {
    to: "/servico/historico",
    label: "Histórico",
    desc: "Atividade do ano de serviço",
    icon: "history",
  },
  {
    to: "/servico/grupos",
    label: "Grupos de serviço",
    desc: "Contactos e composição",
    icon: "group",
  },
];

export default function FieldService() {
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(async () => {
    const [meetings, reports, user] = await Promise.all([
      dataService.getFieldServiceMeetings(),
      dataService.getReports(),
      dataService.getCurrentUser(),
    ]);
    return { meetings, reports, user };
  }, [workspaceRevision]);

  const month = currentMonthKey();
  const myReport = data?.reports.find(
    (r) => r.publisherId === data.user.id && r.month === month,
  );

  return (
    <div>
      <PageHeader
        title="Serviço de Campo"
        subtitle="Saídas, relatórios e grupos"
        icon="service"
      />

      <div
        className={`card flex items-center gap-3 p-4 ${
          myReport ? "" : "border-warning/40 bg-warning/10"
        }`}
      >
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
          <Icon name="report" className="h-6 w-6" />
        </span>
        <div className="flex-1">
          <p className="font-semibold text-ink">Relatório mensal</p>
          <p className="text-sm text-muted">
            {myReport
              ? `Submetido: ${myReport.monthLabel}`
              : "Ainda não submetido este mês"}
          </p>
        </div>
        <Link to="/servico/relatorio" className="btn-primary px-4">
          {myReport ? "Atualizar" : "Submeter"}
        </Link>
      </div>

      <SectionTitle>Próximas saídas</SectionTitle>
      {loading || !data ? (
        <Spinner />
      ) : (
        <ul className="space-y-2">
          {data.meetings
            .slice()
            .sort((a, b) => +new Date(a.date) - +new Date(b.date))
            .map((raw) => mergeFieldServiceAssignment(raw))
            .map((m) => (
              <li key={m.id} className="card flex items-center gap-3 p-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
                  <Icon
                    name={m.type === "testemunho_publico" ? "pin" : "service"}
                    className="h-5 w-5"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">
                    {capitalize(formatDate(m.date))} · {m.time}
                  </p>
                  <p className="truncate text-sm text-muted">
                    {m.location}
                    {m.conductor ? ` — ${m.conductor}` : ""}
                  </p>
                  {m.materialSource && (
                    <p className="mt-0.5 truncate text-xs text-muted">
                      Matéria: {m.materialSource}
                    </p>
                  )}
                </div>
                <Chip tone={m.type === "testemunho_publico" ? "accent" : "primary"}>
                  {m.type === "testemunho_publico" ? "Testemunho" : "Grupo"}
                </Chip>
              </li>
            ))}
        </ul>
      )}

      <SectionTitle>Mais</SectionTitle>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="card flex items-center gap-3 p-4 active:scale-[0.99]">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Icon name={l.icon} className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold text-ink">{l.label}</p>
                <p className="text-sm text-muted">{l.desc}</p>
              </div>
              <Icon name="chevron" className="h-5 w-5 text-muted" />
            </Link>
          </li>
        ))}
      </ul>

      {data?.meetings && (
        <p className="mt-4 text-center text-xs text-muted">
          Próxima saída {relativeDay(
            data.meetings.slice().sort((a, b) => +new Date(a.date) - +new Date(b.date))[0]
              ?.date ?? new Date().toISOString(),
          ).toLowerCase()}.
        </p>
      )}
    </div>
  );
}
