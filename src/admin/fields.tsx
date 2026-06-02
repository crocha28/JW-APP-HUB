export const MATERIAL_SOURCES = [
  "Apostila — lição da semana",
  "Revista — estudo de A Sentinela",
  "Bíblia",
  "Tratado / brochura",
  "Vídeo (jw.org)",
  "Cartas / convites",
  "Outro",
] as const;

export function PersonSelect({
  label,
  value,
  names,
  loading,
  onChange,
}: {
  label: string;
  value: string;
  names: string[];
  loading: boolean;
  onChange: (value: string) => void;
}) {
  const options = value && !names.includes(value) ? [value, ...names] : names;

  return (
    <label className="block w-36 shrink-0 text-xs sm:w-40">
      <span
        className="mb-1 block truncate font-medium uppercase tracking-wide text-muted"
        title={label}
      >
        {label}
      </span>
      <select
        value={value}
        disabled={loading}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => e.stopPropagation()}
        className={`field-input h-9 min-h-0 w-full py-0 text-sm ${!value ? "border-warning/50 bg-warning/5" : ""}`}
      >
        <option value="">{loading ? "A carregar…" : "— Por designar —"}</option>
        {options.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

export function MaterialSourceField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const preset = MATERIAL_SOURCES.includes(value as (typeof MATERIAL_SOURCES)[number])
    ? value
    : value
      ? "Outro"
      : "";
  const custom = preset === "Outro" ? value : "";

  return (
    <div className="flex min-w-[12rem] flex-1 flex-wrap items-end justify-end gap-2 sm:max-w-md">
      <label className="block w-full min-w-[10rem] flex-1 text-xs sm:w-48">
        <span className="mb-1 block font-medium uppercase tracking-wide text-muted">
          Fonte de matéria
        </span>
        <select
          value={preset}
          onChange={(e) => {
            const v = e.target.value;
            onChange(v === "Outro" ? custom : v);
          }}
          onClick={(e) => e.stopPropagation()}
          className={`field-input h-9 min-h-0 w-full py-0 text-sm ${!value ? "border-warning/50 bg-warning/5" : ""}`}
        >
          <option value="">— Por definir —</option>
          {MATERIAL_SOURCES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {preset === "Outro" && (
        <label className="block w-full min-w-[10rem] flex-1 text-xs sm:w-48">
          <span className="mb-1 block font-medium uppercase tracking-wide text-muted">
            Especificar
          </span>
          <input
            type="text"
            value={custom}
            placeholder="Ex.: brochura «Ame as Pessoas»"
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            className="field-input h-9 min-h-0 w-full py-0 text-sm"
          />
        </label>
      )}
    </div>
  );
}
