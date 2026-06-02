import { useState, type FormEvent } from "react";
import { Icon } from "@/components/Icon";

export interface ServiceReportFormValues {
  participated: boolean;
  pioneer: boolean;
  hours?: number;
  studies: number;
  notes?: string;
}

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

export function ServiceReportForm({
  monthLabel,
  initial,
  defaultPioneer = false,
  submitLabel,
  notesPlaceholder = "Algo que queiras comunicar aos anciãos…",
  onSubmit,
  onCancel,
}: {
  monthLabel: string;
  initial?: ServiceReportFormValues | null;
  defaultPioneer?: boolean;
  submitLabel: string;
  notesPlaceholder?: string;
  onSubmit: (values: ServiceReportFormValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const [participated, setParticipated] = useState(initial?.participated ?? true);
  const [pioneer, setPioneer] = useState(initial?.pioneer ?? defaultPioneer);
  const [hours, setHours] = useState(
    initial?.hours !== undefined ? String(initial.hours) : "",
  );
  const [studies, setStudies] = useState(
    initial?.studies !== undefined ? String(initial.studies) : "0",
  );
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit({
        participated,
        pioneer,
        hours: pioneer ? Number(hours) || 0 : undefined,
        studies: participated ? Number(studies) || 0 : 0,
        notes: notes.trim() || undefined,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-sm text-muted">{monthLabel}</p>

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
            label="Pioneiro / auxiliar (registar horas)"
          />

          {pioneer && (
            <div>
              <label htmlFor="sr-hours" className="field-label">
                Horas
              </label>
              <input
                id="sr-hours"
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

          <div>
            <label htmlFor="sr-studies" className="field-label">
              Estudos bíblicos
            </label>
            <input
              id="sr-studies"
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

      <div>
        <label htmlFor="sr-notes" className="field-label">
          Observações (opcional)
        </label>
        <textarea
          id="sr-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder={notesPlaceholder}
          className="field-input py-3"
        />
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="submit" className="btn-primary flex-1" disabled={submitting}>
          {submitting ? "A guardar…" : submitLabel}
          {!submitting && <Icon name="check" className="h-5 w-5" />}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost" disabled={submitting}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
