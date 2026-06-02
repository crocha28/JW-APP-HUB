import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, PageHeader, Spinner } from "@/components/ui";

export default function Groups() {
  const { data, loading } = useAsync(() => dataService.getServiceGroups());

  return (
    <div>
      <PageHeader
        title="Grupos de Serviço"
        subtitle="Composição e contactos"
        icon="group"
      />

      {loading || !data ? (
        <Spinner />
      ) : (
        <div className="space-y-4">
          {data.map((g) => (
            <section key={g.id} className="card overflow-hidden">
              <header className="bg-primary p-4 text-[rgb(var(--c-primary-ink))]">
                <h2 className="font-display text-xl font-bold">{g.name}</h2>
                <p className="text-sm opacity-90">{g.members.length} publicadores</p>
              </header>

              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3 rounded-xl bg-surface-2 p-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Superintendente
                    </p>
                    <p className="font-semibold text-ink">{g.overseer}</p>
                  </div>
                  <a
                    href={`tel:${g.overseerPhone.replace(/\s/g, "")}`}
                    className="btn-ghost px-4"
                    aria-label={`Ligar a ${g.overseer}`}
                  >
                    <Icon name="phone" className="h-5 w-5 text-primary" />
                  </a>
                </div>

                {g.assistant && (
                  <p className="text-sm text-muted">
                    Ajudante de grupo: <span className="text-ink">{g.assistant}</span>
                  </p>
                )}

                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
                    Membros
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {g.members.map((m) => (
                      <li key={m}>
                        <Chip tone="primary">{m}</Chip>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
