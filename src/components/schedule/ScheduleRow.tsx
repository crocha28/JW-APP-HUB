import { FieldSelect } from "@/components/ui";
import { WEEKDAYS } from "@/lib/congregation";

export function ScheduleRow({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: { weekday: number; time: string };
  onChange: (v: { weekday: number; time: string }) => void;
}) {
  return (
    <div>
      <span className="field-label">{label}</span>
      <p className="-mt-1 mb-1.5 text-xs text-muted">{hint}</p>
      <div className="grid grid-cols-2 gap-2">
        <FieldSelect
          value={value.weekday}
          onChange={(e) => onChange({ ...value, weekday: Number(e.target.value) })}
          aria-label={`Dia — ${label}`}
        >
          {WEEKDAYS.map((d, idx) => (
            <option key={idx} value={idx}>
              {d}
            </option>
          ))}
        </FieldSelect>
        <input
          type="time"
          value={value.time}
          onChange={(e) => onChange({ ...value, time: e.target.value })}
          aria-label={`Hora — ${label}`}
          className="field-input"
        />
      </div>
    </div>
  );
}
