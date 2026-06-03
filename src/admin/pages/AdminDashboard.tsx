import { Link, useNavigate } from "react-router-dom";
import { adminService } from "@/admin/adminService";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Spinner } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { capitalize, formatShort, formatDate } from "@/lib/format";
import { filterByWeek, weekStartMonday } from "@/lib/weeklyAssignments";
import { AdminPage, Badge, Panel, StatCard } from "@/admin/ui";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(async () => {
    const [stats, meetings, announcements, events] = await Promise.all([
      adminService.getStats(),
      dataService.getMeetings(),
      adminService.getAnnouncements(),
      dataService.getEvents(),
    ]);
    return { stats, meetings, announcements, events };
  }, [workspaceRevision]);

  const weekMeetings = data
    ? filterByWeek(data.meetings, weekStartMonday(new Date().toISOString())).sort(
        (a, b) => +new Date(a.date) - +new Date(b.date),
      )
    : [];

  return (
    <AdminPage
      title="Painel"
      subtitle="A pulsação da congregação, atualizada em tempo real."
    >
      {loading || !data ? (
        <Spinner />
      ) : (
        <>
          <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Publicadores" value={data.stats.totalPublishers} icon="group" hint={`${data.stats.activePublishers} ativos`} onClick={() => navigate("/admin/publicadores")} />
            <StatCard label="Próximas reuniões" value={data.stats.upcomingMeetings} icon="calendar" hint="Agendadas" onClick={() => navigate("/admin/reunioes")} />
            <StatCard label="Partes por atribuir" value={data.stats.unassignedParts} icon="list" hint="Requerem atenção" onClick={() => navigate("/admin/designacoes")} />
            <StatCard label="Próximas tarefas" value={data.stats.upcomingDuties} icon="duty" hint="Todas as categorias" onClick={() => navigate("/admin/tarefas")} />
          </div>
          <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="Eventos" value={data.stats.upcomingEvents} icon="event" hint="Agendados" onClick={() => navigate("/admin/eventos")} />
            <StatCard label="Territórios ativos" value={data.stats.openTerritories} icon="territory" hint="Atribuídos" onClick={() => navigate("/admin/territorios")} />
            <StatCard label="Pedidos de publ." value={data.stats.pendingLiterature} icon="literature" hint="Pendentes" onClick={() => navigate("/admin/publicacoes")} />
            <StatCard label="Relatórios do mês" value={data.stats.reportsThisMonth} icon="report" hint="Submetidos" onClick={() => navigate("/admin/relatorios")} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Panel className="p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-ink">Próximas reuniões</h3>
                <Link
                  to="/admin/reunioes"
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Ver todas as reuniões
                  <Icon name="chevron" className="h-4 w-4" />
                </Link>
              </div>
              {weekMeetings.length === 0 ? (
                <p className="text-sm text-muted">Sem reuniões nesta semana.</p>
              ) : (
                <div className="divide-y divide-border">
                  {weekMeetings.map((m) => (
                    <div key={m.id} className="flex items-center justify-between py-3">
                      <div>
                        <div className="font-semibold text-ink">{m.theme}</div>
                        <div className="text-xs text-muted">
                          {capitalize(formatDate(m.date))} · {m.time}
                        </div>
                      </div>
                      <Badge tone={m.type === "clm" ? "primary" : "accent"}>
                        {m.type === "clm" ? "meio-semana" : "fim-de-semana"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Panel>

            <Panel className="p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-semibold text-ink">Anúncios</h3>
                <Link
                  to="/admin/anuncios"
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  Ver todos os anúncios
                  <Icon name="chevron" className="h-4 w-4" />
                </Link>
              </div>
              <div className="space-y-3">
                {data.announcements.map((a) => (
                  <div key={a.id} className="border-l-2 border-primary/40 pl-3">
                    <div className="text-sm font-semibold text-ink">{a.title}</div>
                    <div className="line-clamp-2 text-xs text-muted">{a.body}</div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          <Panel className="mt-4 p-5">
            <h3 className="mb-4 font-display text-lg font-semibold text-ink">
              Próximos eventos
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {data.events.map((e) => (
                <div key={e.id} className="rounded-xl border border-border p-3">
                  <div className="text-xs text-muted">{formatShort(e.date)}</div>
                  <div className="mt-1 text-sm font-semibold text-ink">{e.title}</div>
                  {e.location && <div className="mt-1 text-xs text-muted">{e.location}</div>}
                </div>
              ))}
            </div>
          </Panel>
        </>
      )}
    </AdminPage>
  );
}
