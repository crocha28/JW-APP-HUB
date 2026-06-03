import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Icon, type IconName } from "@/components/Icon";
import { Chip, SectionTitle, Spinner } from "@/components/ui";
import { capitalize, formatDate, relativeDay } from "@/lib/format";
import { assignmentKindLabel, boardKindIcon } from "@/lib/labels";

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 19) return "Boa tarde";
  return "Boa noite";
}

const quickActions: { to: string; label: string; icon: IconName }[] = [
  { to: "/servico/relatorio", label: "Relatório", icon: "report" },
  { to: "/literatura", label: "Literatura", icon: "literature" },
  { to: "/ausencias", label: "Ausência", icon: "away" },
  { to: "/territorios", label: "Territórios", icon: "territory" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const rawFirst = (user?.name ?? "").split(" ")[0] || "irmão";
  const firstName = capitalize(rawFirst);

  const workspaceRevision = useWorkspaceRevision();
  const { data, loading } = useAsync(async () => {
    const [assignments, duties, board, events] = await Promise.all([
      dataService.getAssignments(),
      dataService.getDuties(),
      dataService.getBoard(),
      dataService.getEvents(),
    ]);
    return { assignments, duties, board, events };
  }, [workspaceRevision]);

  const nextAssignment = data?.assignments
    .slice()
    .sort((a, b) => +new Date(a.date) - +new Date(b.date))[0];

  const week = data
    ? [
        ...data.assignments.map((a) => ({
          id: a.id,
          date: a.date,
          title: a.part,
          sub: assignmentKindLabel[a.kind],
          icon: "calendar" as IconName,
          to: "/designacoes",
        })),
        ...data.duties.map((d) => ({
          id: d.id,
          date: d.date,
          title: "Dever designado",
          sub: "Deveres",
          icon: "duty" as IconName,
          to: "/deveres",
        })),
      ]
        .sort((a, b) => +new Date(a.date) - +new Date(b.date))
        .slice(0, 4)
    : [];

  return (
    <div className="animate-fade-up">
      <header className="flex items-center justify-between gap-3 py-2">
        <div>
          <p className="text-sm text-muted">
            {capitalize(formatDate(new Date().toISOString()))}
          </p>
          <h1 className="font-display text-3xl font-bold text-ink">
            {greeting()}, {firstName}.
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <Link
            to="/quadro"
            aria-label="Quadro de informações"
            className="relative grid h-11 w-11 place-items-center rounded-full border border-border bg-surface text-ink"
          >
            <Icon name="bell" className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-accent" />
          </Link>
          <Link
            to="/perfil"
            aria-label="O meu perfil"
            className="grid h-11 w-11 place-items-center rounded-full bg-primary text-[rgb(var(--c-primary-ink))] font-display text-lg font-bold"
          >
            {firstName.charAt(0).toUpperCase()}
          </Link>
        </div>
      </header>

      {loading || !data ? (
        <Spinner />
      ) : (
        <>
          {nextAssignment && (
            <Link
              to="/designacoes"
              className="mt-2 block overflow-hidden rounded-3xl bg-primary p-5 text-[rgb(var(--c-primary-ink))] shadow-float transition active:scale-[0.99]"
            >
              <div className="flex items-center justify-between">
                <span className="chip bg-white/15 text-[rgb(var(--c-primary-ink))]">
                  Próxima designação
                </span>
                <span className="text-sm font-semibold opacity-90">
                  {relativeDay(nextAssignment.date)}
                </span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold">
                {nextAssignment.part}
              </h2>
              <p className="opacity-90">{nextAssignment.title}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm opacity-90">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="clock" className="h-4 w-4" />
                  {capitalize(formatDate(nextAssignment.date))}
                  {nextAssignment.time ? ` · ${nextAssignment.time}` : ""}
                </span>
                {nextAssignment.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="pin" className="h-4 w-4" />
                    {nextAssignment.location}
                  </span>
                )}
              </div>
            </Link>
          )}

          <SectionTitle>Ações rápidas</SectionTitle>
          <div className="grid grid-cols-4 gap-2">
            {quickActions.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="card flex flex-col items-center gap-2 px-1 py-3 text-center text-xs font-semibold text-ink transition active:scale-[0.97]"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon name={a.icon} className="h-5 w-5" />
                </span>
                {a.label}
              </Link>
            ))}
          </div>

          <SectionTitle
            action={
              <Link to="/designacoes" className="text-sm font-semibold text-primary">
                Ver tudo
              </Link>
            }
          >
            Esta semana
          </SectionTitle>
          <ul className="space-y-2">
            {week.map((item) => (
              <li key={`${item.icon}-${item.id}`}>
                <Link
                  to={item.to}
                  className="card flex items-center gap-3 p-3 transition active:scale-[0.99]"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
                    <Icon name={item.icon} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{item.title}</p>
                    <p className="text-sm text-muted">{item.sub}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-ink">
                      {relativeDay(item.date)}
                    </p>
                  </div>
                  <Icon name="chevron" className="h-5 w-5 text-muted" />
                </Link>
              </li>
            ))}
          </ul>

          <SectionTitle
            action={
              <Link to="/quadro" className="text-sm font-semibold text-primary">
                Quadro
              </Link>
            }
          >
            Anúncios recentes
          </SectionTitle>
          <ul className="space-y-2">
            {data.board.slice(0, 2).map((b) => (
              <li key={b.id}>
                <Link to="/quadro" className="card flex items-start gap-3 p-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                    <Icon name={boardKindIcon[b.kind]} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-ink">{b.title}</p>
                    {b.summary && (
                      <p className="line-clamp-2 text-sm text-muted">{b.summary}</p>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {data.events[0] && (
            <>
              <SectionTitle
                action={
                  <Link to="/eventos" className="text-sm font-semibold text-primary">
                    Eventos
                  </Link>
                }
              >
                A não perder
              </SectionTitle>
              <Link
                to="/eventos"
                className="card flex items-center gap-3 p-4 transition active:scale-[0.99]"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Icon name="event" className="h-6 w-6" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-ink">{data.events[0].title}</p>
                  <p className="text-sm text-muted">
                    {capitalize(formatDate(data.events[0].date))}
                  </p>
                </div>
                <Chip tone="accent">{relativeDay(data.events[0].date)}</Chip>
              </Link>
            </>
          )}
        </>
      )}
    </div>
  );
}
