import { Icon } from "@/components/Icon";
import { FieldSelect } from "@/components/ui";
import { WEEKDAYS } from "@/lib/congregation";
import { DEFAULT_OUTING } from "./constants";

export type OutingDraft = {
  id?: string;
  weekday: number;
  time: string;
  location: string;
};

export function OutingsEditor({
  value,
  onChange,
}: {
  value: OutingDraft[];
  onChange: (outings: OutingDraft[]) => void;
}) {
  function updateOuting(i: number, patch: Partial<OutingDraft>) {
    onChange(value.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));
  }

  return (
    <div className="space-y-3">
      {value.map((o, i) => (
        <div key={o.id ?? `draft-${i}`} className="rounded-xl border border-border bg-surface-2/50 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted">
              Saída {i + 1}
            </span>
            {value.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(value.filter((_, idx) => idx !== i))}
                aria-label="Remover saída"
                className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger"
              >
                <Icon name="trash" className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <FieldSelect
              value={o.weekday}
              onChange={(e) => updateOuting(i, { weekday: Number(e.target.value) })}
              aria-label="Dia da semana"
              inputSize="sm"
            >
              {WEEKDAYS.map((d, idx) => (
                <option key={idx} value={idx}>
                  {d}
                </option>
              ))}
            </FieldSelect>
            <input
              type="time"
              value={o.time}
              onChange={(e) => updateOuting(i, { time: e.target.value })}
              aria-label="Hora"
              className="field-input h-10 min-h-0 text-sm"
            />
          </div>
          <input
            value={o.location}
            onChange={(e) => updateOuting(i, { location: e.target.value })}
            placeholder="Local (ex.: Salão do Reino)"
            aria-label="Local"
            className="field-input mt-2 h-10 min-h-0 text-sm"
          />
        </div>
      ))}

      <button
        type="button"
        onClick={() => onChange([...value, { ...DEFAULT_OUTING, location: "" }])}
        className="btn-ghost w-full text-sm"
      >
        <Icon name="plus" className="h-4 w-4 text-primary" /> Adicionar saída
      </button>
    </div>
  );
}
