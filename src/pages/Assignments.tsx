import { useMemo, useState } from "react";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { useWorkspaceRevision } from "@/hooks/useWorkspaceRevision";
import { Icon } from "@/components/Icon";
import { Chip, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { capitalize, formatDate } from "@/lib/format";
import { assignmentKindLabel } from "@/lib/labels";
import type { Assignment, AssignmentKind } from "@/lib/types";

const tabs: { id: AssignmentKind; label: string }[] = [
  { id: "clm", label: "Vida e Ministério" },
  { id: "discurso", label: "Discurso Público" },
  { id: "fim_de_semana", label: "Fim de Semana" },
];

export default function Assignments() {
  const workspaceRevision = useWorkspaceRevision();
  const { data, loading, setData } = useAsync(
    () => dataService.getAssignments(),
    [workspaceRevision],
  );
  const [active, setActive] = useState<AssignmentKind>("clm");

  const filtered = useMemo(
    () =>
      (data ?? [])
        .filter((a) => a.kind === active)
        .sort((a, b) => +new Date(a.date) - +new Date(b.date)),
    [data, active],
  );

  async function toggle(id: string) {
    const updated = await dataService.toggleAssignmentConfirmed(id);
    setData(updated);
  }

  return (
    <div>
      <PageHeader
        title="Designações"
        subtitle="As tuas partes e responsabilidades"
        icon="calendar"
      />

      <div
        role="tablist"
        aria-label="Tipo de designação"
        className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={active === t.id}
            onClick={() => setActive(t.id)}
            className={`pill-tab ${
              active === t.id
                ? "bg-primary text-[rgb(var(--c-primary-ink))]"
                : "bg-surface text-muted border border-border"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="calendar"
          title="Sem designações"
          hint={`Não tens partes de ${assignmentKindLabel[active]} agendadas.`}
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((a) => (
            <AssignmentRow key={a.id} a={a} onToggle={() => toggle(a.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AssignmentRow({ a, onToggle }: { a: Assignment; onToggle: () => void }) {
  return (
    <li className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-semibold text-ink">{a.part}</h3>
          <p className="text-sm text-muted">{a.title}</p>
        </div>
        <Chip tone={a.confirmed ? "success" : "warning"}>
          {a.confirmed ? "Confirmado" : "Por confirmar"}
        </Chip>
      </div>

      <dl className="mt-3 space-y-1.5 text-sm text-ink">
        <div className="flex items-center gap-2">
          <Icon name="clock" className="h-4 w-4 text-muted" />
          <dt className="sr-only">Data</dt>
          <dd>
            {capitalize(formatDate(a.date))}
            {a.time ? ` · ${a.time}` : ""}
          </dd>
        </div>
        {a.location && (
          <div className="flex items-center gap-2">
            <Icon name="pin" className="h-4 w-4 text-muted" />
            <dt className="sr-only">Local</dt>
            <dd>{a.location}</dd>
          </div>
        )}
        {a.withWhom && (
          <div className="flex items-center gap-2">
            <Icon name="user" className="h-4 w-4 text-muted" />
            <dt className="sr-only">Com</dt>
            <dd>Com {a.withWhom}</dd>
          </div>
        )}
      </dl>

      <button
        onClick={onToggle}
        className={a.confirmed ? "btn-ghost mt-3 w-full" : "btn-primary mt-3 w-full"}
        aria-pressed={a.confirmed}
      >
        {a.confirmed ? (
          "Anular confirmação"
        ) : (
          <>
            <Icon name="check" className="h-5 w-5" />
            Confirmar presença
          </>
        )}
      </button>
    </li>
  );
}
