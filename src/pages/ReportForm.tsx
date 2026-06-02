import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { dataService } from "@/lib/dataService";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/ui";

const monthLabel = new Intl.DateTimeFormat("pt-PT", {
  month: "long",
  year: "numeric",
});

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left"
    >
      <span className="font-semibold text-ink">{label}</span>
      <span
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          checked ? "bg-primary" : "bg-surface-2"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </span>
    </button>
  );
}

export default function ReportForm() {
  const navigate = useNavigate();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [participated, setParticipated] = useState(true);
  const [pioneer, setPioneer] = useState(false);
  const [hours, setHours] = useState("");
  const [studies, setStudies] = useState("0");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await dataService.submitReport({
      month,
      monthLabel: capitalizeMonth(monthLabel.format(now)),
      participated,
      pioneer,
      hours: pioneer ? Number(hours) || 0 : undefined,
      studies: Number(studies) || 0,
      notes: notes.trim() || undefined,
    });
    setSubmitting(false);
    setDone(true);
    setTimeout(() => navigate("/servico"), 1200);
  }

  if (done) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <div className="animate-scale-in text-center">
          <span className="mx-auto mb-4 grid h-20 w-20 place-items-center rounded-full bg-success/15 text-success">
            <Icon name="check" className="h-10 w-10" />
          </span>
          <h2 className="font-display text-2xl font-bold text-ink">Relatório enviado!</h2>
          <p className="text-muted">Obrigado pelo teu relato.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Relatório de Serviço"
        subtitle={capitalizeMonth(monthLabel.format(now))}
        icon="report"
      />

      <form onSubmit={handleSubmit} className="space-y-4">
        <Toggle
          checked={participated}
          onChange={setParticipated}
          label="Participei no ministério este mês"
        />

        {participated && (
          <>
            <Toggle
              checked={pioneer}
              onChange={setPioneer}
              label="Sou pioneiro / auxiliar (registar horas)"
            />

            {pioneer && (
              <div className="card p-4">
                <label htmlFor="hours" className="field-label">
                  Horas
                </label>
                <input
                  id="hours"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  placeholder="0"
                  className="field-input"
                />
              </div>
            )}

            <div className="card p-4">
              <label htmlFor="studies" className="field-label">
                Estudos bíblicos
              </label>
              <input
                id="studies"
                type="number"
                inputMode="numeric"
                min={0}
                value={studies}
                onChange={(e) => setStudies(e.target.value)}
                className="field-input"
              />
            </div>
          </>
        )}

        <div className="card p-4">
          <label htmlFor="notes" className="field-label">
            Observações (opcional)
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Algo que queiras comunicar aos anciãos…"
            className="field-input py-3"
          />
        </div>

        <button type="submit" className="btn-primary w-full" disabled={submitting}>
          {submitting ? "A enviar…" : "Submeter relatório"}
          {!submitting && <Icon name="send" className="h-5 w-5" />}
        </button>
      </form>
    </div>
  );
}

function capitalizeMonth(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
