import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/ui";

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="font-semibold text-ink">{title}</p>
        {desc && <p className="text-sm text-muted">{desc}</p>}
      </div>
      {children}
    </div>
  );
}

function Switch({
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
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${
        checked ? "bg-primary" : "bg-surface-2 border border-border"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

export default function Settings() {
  const {
    theme,
    setTheme,
    largeText,
    setLargeText,
    highContrast,
    setHighContrast,
  } = useTheme();
  const { demoMode } = useAuth();

  const [notifications, setNotifications] = useState(
    () => localStorage.getItem("jw-app:notif") !== "off",
  );
  const [reminders, setReminders] = useState(
    () => localStorage.getItem("jw-app:remind") !== "off",
  );

  const themeOptions: { id: typeof theme; label: string; icon: "sun" | "moon" | "settings" }[] = [
    { id: "claro", label: "Claro", icon: "sun" },
    { id: "escuro", label: "Escuro", icon: "moon" },
    { id: "auto", label: "Automático", icon: "settings" },
  ];

  return (
    <div>
      <PageHeader title="Definições" subtitle="Personaliza a tua experiência" icon="settings" />

      <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Aparência
      </h2>
      <div className="card p-4">
        <p className="field-label">Tema</p>
        <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-2">
          {themeOptions.map((opt) => (
            <button
              key={opt.id}
              role="radio"
              aria-checked={theme === opt.id}
              onClick={() => setTheme(opt.id)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-sm font-semibold transition ${
                theme === opt.id
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border bg-surface text-muted"
              }`}
            >
              <Icon name={opt.icon} className="h-5 w-5" />
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
        Acessibilidade
      </h2>
      <div className="card divide-y divide-border">
        <Row title="Texto maior" desc="Aumenta o tamanho da letra">
          <Switch checked={largeText} onChange={setLargeText} label="Texto maior" />
        </Row>
        <Row title="Alto contraste" desc="Realça contornos e cores">
          <Switch
            checked={highContrast}
            onChange={setHighContrast}
            label="Alto contraste"
          />
        </Row>
      </div>

      <h2 className="mb-2 mt-6 text-xs font-semibold uppercase tracking-wide text-muted">
        Notificações
      </h2>
      <div className="card divide-y divide-border">
        <Row title="Notificações" desc="Novas designações, deveres e anúncios">
          <Switch
            checked={notifications}
            onChange={(v) => {
              setNotifications(v);
              localStorage.setItem("jw-app:notif", v ? "on" : "off");
            }}
            label="Notificações"
          />
        </Row>
        <Row title="Lembretes" desc="Aviso antes das tuas partes e deveres">
          <Switch
            checked={reminders}
            onChange={(v) => {
              setReminders(v);
              localStorage.setItem("jw-app:remind", v ? "on" : "off");
            }}
            label="Lembretes"
          />
        </Row>
      </div>

      {demoMode && (
        <p className="mt-6 rounded-xl border border-accent/30 bg-accent-soft px-4 py-3 text-sm text-ink">
          Estás em <strong>modo demonstração</strong>. Configura o Supabase (ficheiro{" "}
          <code>.env</code>) para ativar autenticação e dados reais.
        </p>
      )}
    </div>
  );
}
