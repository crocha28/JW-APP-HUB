import { useEffect, useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { weekdayLabel } from "@/lib/congregation";
import { Icon } from "@/components/Icon";
import { ErrorNote } from "@/components/ui";
import { ScheduleRow } from "@/components/schedule/ScheduleRow";
import { OutingsEditor, type OutingDraft } from "@/components/schedule/OutingsEditor";
import { DEFAULT_OUTING } from "@/components/schedule/constants";
import { AdminPage, Panel } from "@/admin/ui";

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* indisponível */
    }
  }
  return (
    <button onClick={copy} className="btn-ghost h-8 px-2.5 text-xs" aria-label="Copiar">
      <Icon name={copied ? "check" : "copy"} className="h-3.5 w-3.5 text-primary" />
      {copied ? "Copiado" : "Copiar"}
    </button>
  );
}

function SchedulePanel({
  midweek,
  weekend,
  outings,
  onSave,
}: {
  midweek: { weekday: number; time: string };
  weekend: { weekday: number; time: string };
  outings: OutingDraft[];
  onSave: (input: {
    midweek: { weekday: number; time: string };
    weekend: { weekday: number; time: string };
    outings: OutingDraft[];
  }) => Promise<unknown>;
}) {
  const [editingMeetings, setEditingMeetings] = useState(false);
  const [editingOutings, setEditingOutings] = useState(false);
  const [draftMidweek, setDraftMidweek] = useState(midweek);
  const [draftWeekend, setDraftWeekend] = useState(weekend);
  const [draftOutings, setDraftOutings] = useState(outings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!editingMeetings) setDraftMidweek(midweek);
    if (!editingOutings) setDraftOutings(outings);
    if (!editingMeetings) setDraftWeekend(weekend);
  }, [midweek, weekend, outings, editingMeetings, editingOutings]);

  async function saveMeetings() {
    setError(null);
    setSaving(true);
    try {
      await onSave({ midweek: draftMidweek, weekend: draftWeekend, outings });
      setEditingMeetings(false);
      flashSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível guardar.");
    } finally {
      setSaving(false);
    }
  }

  async function saveOutings() {
    setError(null);
    const valid = draftOutings.filter((o) => o.location.trim());
    if (valid.length === 0) {
      setError("Adiciona pelo menos uma saída com local definido.");
      return;
    }
    setSaving(true);
    try {
      await onSave({ midweek, weekend, outings: valid });
      setEditingOutings(false);
      flashSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível guardar.");
    } finally {
      setSaving(false);
    }
  }

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:col-span-2 lg:grid-cols-2">
      {(error || saved) && (
        <div className="flex flex-col gap-4 lg:col-span-2">
          {error && <ErrorNote message={error} />}
          {saved && (
            <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-ink">
              Horários atualizados. Reuniões e saídas de pregação foram recalculadas automaticamente.
            </p>
          )}
        </div>
      )}

      <Panel className="p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink">Horário das reuniões</h3>
          {!editingMeetings && (
            <button
              type="button"
              onClick={() => setEditingMeetings(true)}
              className="btn-ghost shrink-0 px-2.5 text-xs"
            >
              <Icon name="edit" className="h-3.5 w-3.5 text-primary" />
              Editar
            </button>
          )}
        </div>

        {editingMeetings ? (
          <div className="space-y-4">
            <ScheduleRow
              label="Reunião de meio de semana"
              hint="Vida e Ministério Cristão"
              value={draftMidweek}
              onChange={setDraftMidweek}
            />
            <ScheduleRow
              label="Reunião de fim de semana"
              hint="Discurso público e A Sentinela"
              value={draftWeekend}
              onChange={setDraftWeekend}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftMidweek(midweek);
                  setDraftWeekend(weekend);
                  setEditingMeetings(false);
                  setError(null);
                }}
                className="btn-ghost flex-1 text-sm"
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveMeetings}
                disabled={saving}
                className="btn-primary flex-1 text-sm"
              >
                {saving ? "A guardar…" : "Guardar reuniões"}
              </button>
            </div>
          </div>
        ) : (
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Icon name="calendar" className="h-4 w-4 text-primary" />
              <span className="text-muted">Meio de semana</span>
              <span className="ml-auto font-semibold text-ink">
                {weekdayLabel(midweek.weekday)} · {midweek.time}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Icon name="calendar" className="h-4 w-4 text-primary" />
              <span className="text-muted">Fim de semana</span>
              <span className="ml-auto font-semibold text-ink">
                {weekdayLabel(weekend.weekday)} · {weekend.time}
              </span>
            </li>
          </ul>
        )}
      </Panel>

      <Panel className="p-5">
        <div className="mb-3 flex items-start justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-ink">Saídas de pregação</h3>
          {!editingOutings && (
            <button
              type="button"
              onClick={() => {
                setDraftOutings(
                  outings.length > 0 ? outings : [{ ...DEFAULT_OUTING }],
                );
                setEditingOutings(true);
              }}
              className="btn-ghost shrink-0 px-2.5 text-xs"
            >
              <Icon name="edit" className="h-3.5 w-3.5 text-primary" />
              Editar
            </button>
          )}
        </div>

        {editingOutings ? (
          <div className="space-y-4">
            <OutingsEditor value={draftOutings} onChange={setDraftOutings} />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraftOutings(outings);
                  setEditingOutings(false);
                  setError(null);
                }}
                className="btn-ghost flex-1 text-sm"
                disabled={saving}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveOutings}
                disabled={saving}
                className="btn-primary flex-1 text-sm"
              >
                {saving ? "A guardar…" : "Guardar saídas"}
              </button>
            </div>
          </div>
        ) : outings.length === 0 ? (
          <p className="text-sm text-muted">Nenhuma saída configurada.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {outings.map((o) => (
              <li key={o.id ?? `${o.weekday}-${o.time}`} className="flex items-center gap-2">
                <Icon name="pin" className="h-4 w-4 text-primary" />
                <span className="font-semibold text-ink">{o.location}</span>
                <span className="ml-auto text-muted">
                  {weekdayLabel(o.weekday)} · {o.time}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

export default function AdminSettings() {
  const { theme, setTheme } = useTheme();
  const { demoMode, workspace, updateWorkspaceSchedule } = useAuth();

  const options: { id: typeof theme; label: string; icon: "sun" | "moon" | "settings" }[] = [
    { id: "claro", label: "Claro", icon: "sun" },
    { id: "escuro", label: "Escuro", icon: "moon" },
    { id: "auto", label: "Automático", icon: "settings" },
  ];

  return (
    <AdminPage title="Definições" subtitle="Configuração da congregação e do painel.">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel className="p-5">
          <h3 className="mb-3 font-display text-lg font-semibold text-ink">Congregação</h3>
          {workspace ? (
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Nome</dt>
                <dd className="font-semibold text-ink">{workspace.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Administrador</dt>
                <dd className="font-semibold text-ink">{workspace.adminName}</dd>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                <dt className="text-muted">Código da congregação</dt>
                <dd className="flex items-center gap-2">
                  <code className="font-mono tracking-wider text-ink">{workspace.joinCode}</code>
                  <CopyButton value={workspace.joinCode} />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Código de administrador</dt>
                <dd className="flex items-center gap-2">
                  <code className="font-mono tracking-wider text-ink">{workspace.adminCode}</code>
                  <CopyButton value={workspace.adminCode} />
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-muted">Sem workspace configurado.</p>
          )}
        </Panel>

        <Panel className="p-5">
          <h3 className="mb-3 font-display text-lg font-semibold text-ink">Aparência</h3>
          <div className="grid grid-cols-3 gap-2">
            {options.map((o) => (
              <button
                key={o.id}
                onClick={() => setTheme(o.id)}
                aria-pressed={theme === o.id}
                className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-semibold transition ${
                  theme === o.id
                    ? "border-primary bg-primary-soft text-primary"
                    : "border-border text-muted hover:bg-surface-2"
                }`}
              >
                <Icon name={o.icon} className="h-5 w-5" />
                {o.label}
              </button>
            ))}
          </div>
        </Panel>

        {workspace && (
          <SchedulePanel
            midweek={workspace.midweek}
            weekend={workspace.weekend}
            outings={workspace.outings}
            onSave={updateWorkspaceSchedule}
          />
        )}
      </div>

      {demoMode && (
        <p className="mt-4 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-ink">
          Painel em <strong>modo demonstração</strong>. Os dados da congregação ficam guardados
          neste dispositivo. Configura o Supabase para sincronizar entre utilizadores com
          permissões por papel.
        </p>
      )}
    </AdminPage>
  );
}
