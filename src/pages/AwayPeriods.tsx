import { useState, type FormEvent } from "react";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { EmptyState, ErrorNote, PageHeader, Spinner } from "@/components/ui";
import { formatShort } from "@/lib/format";

export default function AwayPeriods() {
  const { data: user } = useAsync(() => dataService.getCurrentUser());
  const { data, loading, setData } = useAsync(() => dataService.getAwayPeriods());
  const mine = (data ?? []).filter((p) => !user || p.publisherId === user.id);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!from || !to) {
      setError("Indica as datas de início e fim.");
      return;
    }
    if (new Date(to) < new Date(from)) {
      setError("A data de fim não pode ser anterior à de início.");
      return;
    }
    setSaving(true);
    if (!user) return;
    const updated = await dataService.addAwayPeriod({
      publisherId: user.id,
      publisherName: user.name,
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
      reason: reason.trim() || undefined,
    });
    setData(updated);
    setFrom("");
    setTo("");
    setReason("");
    setSaving(false);
    setOpen(false);
  }

  async function remove(id: string) {
    const updated = await dataService.removeAwayPeriod(id);
    setData(updated);
  }

  return (
    <div>
      <PageHeader
        title="Períodos de Ausência"
        subtitle="Comunica quando estarás indisponível"
        icon="away"
      />

      {!open ? (
        <button onClick={() => setOpen(true)} className="btn-primary mb-4 w-full">
          <Icon name="plus" className="h-5 w-5" />
          Marcar ausência
        </button>
      ) : (
        <form onSubmit={submit} className="card mb-4 space-y-3 p-4">
          {error && <ErrorNote message={error} />}
          <div className="flex gap-3">
            <div className="flex-1">
              <label htmlFor="from" className="field-label">
                De
              </label>
              <input
                id="from"
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="field-input"
                required
              />
            </div>
            <div className="flex-1">
              <label htmlFor="to" className="field-label">
                Até
              </label>
              <input
                id="to"
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="field-input"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="reason" className="field-label">
              Motivo (opcional)
            </label>
            <input
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="ex.: Férias, trabalho…"
              className="field-input"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="btn-ghost flex-1"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={saving}>
              {saving ? "A guardar…" : "Guardar"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner />
      ) : mine.length === 0 ? (
        <EmptyState
          icon="away"
          title="Sem ausências marcadas"
          hint="Os anciãos serão informados quando marcares uma."
        />
      ) : (
        <ul className="space-y-2">
          {mine.map((p) => (
            <li key={p.id} className="card flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent">
                <Icon name="away" className="h-5 w-5" />
              </span>
              <div className="flex-1">
                <p className="font-semibold text-ink">
                  {formatShort(p.from)} – {formatShort(p.to)}
                </p>
                {p.reason && <p className="text-sm text-muted">{p.reason}</p>}
              </div>
              <button
                onClick={() => remove(p.id)}
                aria-label="Remover ausência"
                className="grid h-10 w-10 place-items-center rounded-xl text-danger hover:bg-danger/10"
              >
                <Icon name="trash" className="h-5 w-5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
