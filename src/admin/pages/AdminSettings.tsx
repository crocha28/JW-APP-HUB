import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { weekdayLabel } from "@/lib/congregation";
import { Icon } from "@/components/Icon";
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

export default function AdminSettings() {
  const { theme, setTheme } = useTheme();
  const { demoMode, workspace } = useAuth();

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
          <Panel className="p-5">
            <h3 className="mb-3 font-display text-lg font-semibold text-ink">Horário das reuniões</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Icon name="calendar" className="h-4 w-4 text-primary" />
                <span className="text-muted">Meio de semana</span>
                <span className="ml-auto font-semibold text-ink">
                  {weekdayLabel(workspace.midweek.weekday)} · {workspace.midweek.time}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Icon name="calendar" className="h-4 w-4 text-primary" />
                <span className="text-muted">Fim de semana</span>
                <span className="ml-auto font-semibold text-ink">
                  {weekdayLabel(workspace.weekend.weekday)} · {workspace.weekend.time}
                </span>
              </li>
            </ul>
          </Panel>
        )}

        {workspace && (
          <Panel className="p-5">
            <h3 className="mb-3 font-display text-lg font-semibold text-ink">Saídas de pregação</h3>
            {workspace.outings.length === 0 ? (
              <p className="text-sm text-muted">Nenhuma saída configurada.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {workspace.outings.map((o) => (
                  <li key={o.id} className="flex items-center gap-2">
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
