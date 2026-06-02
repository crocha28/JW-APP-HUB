import { useState, type FormEvent, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/Icon";
import { ErrorNote } from "@/components/ui";
import { WEEKDAYS, weekdayLabel } from "@/lib/congregation";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-bg">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, rgb(var(--c-primary) / 0.22), transparent 60%), radial-gradient(80% 60% at 100% 110%, rgb(var(--c-accent) / 0.16), transparent 55%)",
        }}
      />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-10 pt-safe">
        <div className="flex flex-1 flex-col justify-center py-10">
          <div className="mb-8 text-center">
            <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-primary text-[rgb(var(--c-primary-ink))] shadow-float">
              <Icon name="sparkles" className="h-8 w-8" filled />
            </span>
            <h1 className="font-display text-4xl font-bold tracking-tight text-ink text-balance">
              Plataforma da Congregação
            </h1>
            <p className="mt-2 text-muted">
              Designações, agendas, serviço de campo e anúncios — num só lugar.
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Login() {
  const { user, isAdmin, demoMode } = useAuth();
  const location = useLocation() as { state?: { from?: { pathname?: string } } };

  if (user) {
    // Administradores vão sempre para o painel; publicadores regressam à página de origem.
    const fallback = location.state?.from?.pathname ?? "/";
    return <Navigate to={isAdmin ? "/admin" : fallback} replace />;
  }

  return <Shell>{demoMode ? <CodeFlow /> : <PasswordForm />}</Shell>;
}

/* ---------- Fluxo por códigos + criação de congregação (modo demo) ---------- */

type View = "entrar" | "criar" | "criado";

function CodeFlow() {
  const { hasWorkspace } = useAuth();
  const [view, setView] = useState<View>("entrar");

  if (view === "criar") return <CreateWizard onBack={() => setView("entrar")} onCreated={() => setView("criado")} />;
  if (view === "criado") return <CreatedSuccess />;

  return (
    <>
      <SignInWithCodes />
      <div className="mt-6 animate-fade-up rounded-2xl border border-border bg-surface p-5 text-center">
        <h2 className="font-display text-base font-bold text-ink">És administrador?</h2>
        <p className="mt-1 text-sm text-muted">
          {hasWorkspace
            ? "Já existe uma congregação criada. Entra com o teu código pessoal de administrador."
            : "Cria o workspace da congregação para começar. Defines o horário das reuniões e as saídas de pregação."}
        </p>
        {!hasWorkspace && (
          <button onClick={() => setView("criar")} className="btn-primary mt-3 w-full">
            <Icon name="plus" className="h-5 w-5" /> Criar congregação
          </button>
        )}
      </div>
    </>
  );
}

function SignInWithCodes() {
  const { signInWithCodes } = useAuth();
  const [joinCode, setJoinCode] = useState("");
  const [personalCode, setPersonalCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // O redirecionamento (por papel) é tratado no componente Login após a sessão ser criada.
      await signInWithCodes(joinCode, personalCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-scale-in space-y-4 p-6" noValidate>
      {error && <ErrorNote message={error} />}

      <div>
        <label htmlFor="join" className="field-label">
          Código da congregação
        </label>
        <input
          id="join"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
          placeholder="XXXX-XXXX"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
          className="field-input font-mono tracking-widest"
        />
      </div>

      <div>
        <label htmlFor="personal" className="field-label">
          Código pessoal
        </label>
        <input
          id="personal"
          value={personalCode}
          onChange={(e) => setPersonalCode(e.target.value.toUpperCase())}
          placeholder="••••••"
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          required
          className="field-input font-mono tracking-widest"
        />
      </div>

      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "A entrar…" : "Entrar"}
        {!submitting && <Icon name="chevron" className="h-5 w-5" />}
      </button>

      <p className="text-center text-sm text-muted">
        O teu código pessoal é fornecido pelo administrador da congregação.
      </p>
    </form>
  );
}

const DEFAULT_OUTING = { weekday: 6, time: "09:30", location: "Salão do Reino" };

function CreateWizard({ onBack, onCreated }: { onBack: () => void; onCreated: () => void }) {
  const { createWorkspace } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [midweek, setMidweek] = useState({ weekday: 4, time: "19:30" });
  const [weekend, setWeekend] = useState({ weekday: 0, time: "10:00" });
  const [outings, setOutings] = useState([{ ...DEFAULT_OUTING }]);

  function fillExample() {
    setName("Congregação Centro — Lisboa");
    setAdminName("Maria Administradora");
  }

  function updateOuting(i: number, patch: Partial<(typeof outings)[number]>) {
    setOutings((prev) => prev.map((o, idx) => (idx === i ? { ...o, ...patch } : o)));
  }

  async function handleCreate() {
    setError(null);
    setSubmitting(true);
    try {
      await createWorkspace({ name, adminName, midweek, weekend, outings });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível criar a congregação.");
      setSubmitting(false);
    }
  }

  const canStep1 = name.trim().length > 1 && adminName.trim().length > 1;

  return (
    <div className="card animate-scale-in p-6">
      <div className="mb-5 flex items-center justify-between">
        <button onClick={step === 1 ? onBack : () => setStep((s) => s - 1)} className="btn-ghost h-9 px-2 text-sm">
          <Icon name="chevron" className="h-4 w-4 rotate-180" /> Voltar
        </button>
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 rounded-full transition-all ${
                n === step ? "w-6 bg-primary" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>
      </div>

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Dados da congregação</h2>
            <p className="text-sm text-muted">Identifica a congregação e quem a administra.</p>
          </div>
          <div>
            <label htmlFor="cong-name" className="field-label">Nome da congregação</label>
            <input
              id="cong-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex.: Congregação Centro — Lisboa"
              className="field-input"
              autoFocus
            />
          </div>
          <div>
            <label htmlFor="admin-name" className="field-label">O teu nome (administrador)</label>
            <input
              id="admin-name"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="ex.: Maria Silva"
              className="field-input"
            />
          </div>
          <button
            type="button"
            onClick={fillExample}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Preencher com dados de exemplo
          </button>
          <button onClick={() => setStep(2)} disabled={!canStep1} className="btn-primary w-full">
            Continuar <Icon name="arrow-right" className="h-5 w-5" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Horário das reuniões</h2>
            <p className="text-sm text-muted">Quando se realizam as reuniões da congregação.</p>
          </div>
          <ScheduleRow
            label="Reunião de meio de semana"
            hint="Vida e Ministério Cristão"
            value={midweek}
            onChange={setMidweek}
          />
          <ScheduleRow
            label="Reunião de fim de semana"
            hint="Discurso público e A Sentinela"
            value={weekend}
            onChange={setWeekend}
          />
          <button onClick={() => setStep(3)} className="btn-primary w-full">
            Continuar <Icon name="arrow-right" className="h-5 w-5" />
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Saídas de pregação</h2>
            <p className="text-sm text-muted">Define os horários habituais para o serviço de campo.</p>
          </div>

          <div className="space-y-3">
            {outings.map((o, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface-2/50 p-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Saída {i + 1}
                  </span>
                  {outings.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setOutings((prev) => prev.filter((_, idx) => idx !== i))}
                      aria-label="Remover saída"
                      className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger"
                    >
                      <Icon name="trash" className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={o.weekday}
                    onChange={(e) => updateOuting(i, { weekday: Number(e.target.value) })}
                    aria-label="Dia da semana"
                    className="field-input h-10 min-h-0 text-sm"
                  >
                    {WEEKDAYS.map((d, idx) => (
                      <option key={idx} value={idx}>{d}</option>
                    ))}
                  </select>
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
          </div>

          <button
            type="button"
            onClick={() => setOutings((prev) => [...prev, { ...DEFAULT_OUTING, location: "" }])}
            className="btn-ghost w-full text-sm"
          >
            <Icon name="plus" className="h-4 w-4 text-primary" /> Adicionar saída
          </button>

          <button onClick={handleCreate} disabled={submitting} className="btn-primary w-full">
            {submitting ? "A criar…" : "Criar workspace"}
            {!submitting && <Icon name="check" className="h-5 w-5" />}
          </button>
        </div>
      )}
    </div>
  );
}

function ScheduleRow({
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
        <select
          value={value.weekday}
          onChange={(e) => onChange({ ...value, weekday: Number(e.target.value) })}
          aria-label={`Dia — ${label}`}
          className="field-input"
        >
          {WEEKDAYS.map((d, idx) => (
            <option key={idx} value={idx}>{d}</option>
          ))}
        </select>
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

function CreatedSuccess() {
  const { workspace } = useAuth();
  const navigate = useNavigate();
  if (!workspace) return null;

  return (
    <div className="card animate-scale-in space-y-5 p-6 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-success/15 text-success">
        <Icon name="check" className="h-7 w-7" />
      </span>
      <div>
        <h2 className="font-display text-2xl font-bold text-ink">Congregação criada!</h2>
        <p className="mt-1 text-sm text-muted">
          Guarda estes códigos. Vais precisar deles para partilhar com os publicadores.
        </p>
      </div>

      <CodeCard label="Código da congregação" code={workspace.joinCode} hint="Igual para todos os membros." />
      <CodeCard label="O teu código de administrador" code={workspace.adminCode} hint="Pessoal — usa-o para voltar a entrar." />

      <div className="rounded-xl border border-border bg-surface-2/60 p-3 text-left text-xs text-muted">
        <p className="font-semibold text-ink">Reuniões</p>
        <p>{weekdayLabel(workspace.midweek.weekday)} às {workspace.midweek.time} · {weekdayLabel(workspace.weekend.weekday)} às {workspace.weekend.time}</p>
        {workspace.outings.length > 0 && (
          <>
            <p className="mt-2 font-semibold text-ink">Saídas de pregação</p>
            {workspace.outings.map((o) => (
              <p key={o.id}>{weekdayLabel(o.weekday)} às {o.time} · {o.location}</p>
            ))}
          </>
        )}
      </div>

      <button onClick={() => navigate("/admin", { replace: true })} className="btn-primary w-full">
        Ir para o painel <Icon name="arrow-right" className="h-5 w-5" />
      </button>
    </div>
  );
}

function CodeCard({ label, code, hint }: { label: string; code: string; hint: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard pode estar indisponível */
    }
  }
  return (
    <div className="rounded-xl border border-primary/30 bg-primary-soft p-4 text-left">
      <div className="text-[11px] font-semibold uppercase tracking-widest text-primary">{label}</div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <code className="font-mono text-2xl font-bold tracking-widest text-ink">{code}</code>
        <button onClick={copy} className="btn-ghost h-9 px-3 text-sm" aria-label={`Copiar ${label}`}>
          <Icon name={copied ? "check" : "copy"} className="h-4 w-4 text-primary" />
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>
      <div className="mt-1 text-xs text-muted">{hint}</div>
    </div>
  );
}

/* ---------- Formulário email/palavra-passe (quando Supabase está ativo) ---------- */

function PasswordForm() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível entrar.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card animate-scale-in space-y-4 p-6" noValidate>
      {error && <ErrorNote message={error} />}
      <div>
        <label htmlFor="email" className="field-label">Email</label>
        <input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@exemplo.pt"
          className="field-input"
        />
      </div>
      <div>
        <label htmlFor="password" className="field-label">Palavra-passe</label>
        <div className="relative">
          <input
            id="password"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="field-input pr-24"
          />
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="absolute inset-y-0 right-2 my-auto h-9 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-soft"
            aria-pressed={showPw}
          >
            {showPw ? "Ocultar" : "Mostrar"}
          </button>
        </div>
      </div>
      <button type="submit" className="btn-primary w-full" disabled={submitting}>
        {submitting ? "A entrar…" : "Entrar"}
        {!submitting && <Icon name="chevron" className="h-5 w-5" />}
      </button>
    </form>
  );
}
