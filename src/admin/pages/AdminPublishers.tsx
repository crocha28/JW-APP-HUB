import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Modal, Panel } from "@/admin/ui";
import {
  PRIVILEGE_LABEL,
  STATUS_LABEL,
  type AdminPublisher,
  type Privilege,
  type PublisherStatus,
} from "@/admin/adminTypes";

const ALL_STATUSES: PublisherStatus[] = [
  "active",
  "inactive",
  "regular_pioneer",
  "auxiliary_pioneer",
];
const ALL_PRIVILEGES: Privilege[] = [
  "elder",
  "servant",
  "reader",
  "attendant",
  "sound",
  "microphone",
];

function MaskedCode({ code }: { code: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex items-center gap-1.5">
      <code className="font-mono tracking-wider text-ink">{shown ? code : "••••••"}</code>
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-surface-2 hover:text-ink"
        aria-label={shown ? "Esconder código" : "Mostrar código"}
      >
        <Icon name={shown ? "eye-off" : "eye"} className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={() => void navigator.clipboard?.writeText(code)}
        className="grid h-7 w-7 place-items-center rounded text-muted hover:bg-surface-2 hover:text-ink"
        aria-label="Copiar código"
      >
        <Icon name="copy" className="h-4 w-4" />
      </button>
    </div>
  );
}

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; item: AdminPublisher }
  | null;

export default function AdminPublishers() {
  const { user } = useAuth();
  const actor = user?.name ?? "Administrador";
  const { data: pubs, loading, setData } = useAsync(() => adminService.getPublishers());
  const { data: cong } = useAsync(() => adminService.getCongregation());
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<PublisherStatus | "">("");
  const [groupFilter, setGroupFilter] = useState("");
  const [privilegeFilter, setPrivilegeFilter] = useState<Privilege | "">("");
  const [genderFilter, setGenderFilter] = useState<"male" | "female" | "">("");
  const [modal, setModal] = useState<ModalState>(null);
  const [viewing, setViewing] = useState<AdminPublisher | null>(null);

  const groups = useMemo(() => {
    const set = new Set<string>();
    for (const p of pubs ?? []) {
      if (p.group) set.add(p.group);
    }
    return [...set].sort((a, b) => a.localeCompare(b, "pt"));
  }, [pubs]);

  const hasFilters = Boolean(
    q || statusFilter || groupFilter || privilegeFilter || genderFilter,
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (pubs ?? []).filter((p) => {
      if (needle) {
        const hay = [p.name, p.email, p.group, p.phone]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      if (statusFilter && p.status !== statusFilter) return false;
      if (groupFilter && p.group !== groupFilter) return false;
      if (privilegeFilter && !p.privileges.includes(privilegeFilter)) return false;
      if (genderFilter && p.gender !== genderFilter) return false;
      return true;
    });
  }, [pubs, q, statusFilter, groupFilter, privilegeFilter, genderFilter]);

  function clearFilters() {
    setQ("");
    setStatusFilter("");
    setGroupFilter("");
    setPrivilegeFilter("");
    setGenderFilter("");
  }

  async function handleSave(form: Omit<AdminPublisher, "id" | "personalCode">) {
    if (modal?.mode === "edit") {
      const updated = await adminService.updatePublisher(modal.item.id, form, actor);
      setData(updated);
      if (viewing?.id === modal.item.id) {
        setViewing(updated.find((x) => x.id === modal.item.id) ?? null);
      }
    } else {
      await adminService.createPublisher(form, actor);
      setData(await adminService.getPublishers());
    }
    setModal(null);
  }

  async function handleDelete(p: AdminPublisher) {
    if (!window.confirm(`Eliminar ${p.name}? O acesso desta pessoa também será removido.`))
      return;
    const updated = await adminService.deletePublisher(p.id, actor);
    setData(updated);
    if (viewing?.id === p.id) setViewing(null);
  }

  const viewed = viewing
    ? (pubs ?? []).find((p) => p.id === viewing.id) ?? viewing
    : null;

  return (
    <AdminPage
      title="Publicadores"
      subtitle="Gerir o diretório da congregação e os códigos de acesso."
      actions={
        <button onClick={() => setModal({ mode: "create" })} className="btn-primary px-4 text-sm">
          <Icon name="plus" className="h-4 w-4" /> Adicionar publicador
        </button>
      }
    >
      {cong && (
        <Panel className="mb-4 flex items-center justify-between p-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-muted">
              Código da congregação
            </div>
            <div className="mt-0.5 font-mono text-xl tracking-wider text-ink">
              {cong.joinCode}
            </div>
            <div className="mt-1 text-xs text-muted">
              Partilha este código com os publicadores — precisam dele para entrar.
            </div>
          </div>
          <button
            onClick={() => navigator.clipboard?.writeText(cong.joinCode)}
            className="btn-ghost px-3 text-sm"
          >
            <Icon name="copy" className="h-4 w-4 text-primary" /> Copiar
          </button>
        </Panel>
      )}

      <Panel className="mb-4 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            Filtrar publicadores
          </span>
          <span className="text-xs text-muted">
            {filtered.length} de {(pubs ?? []).length}{" "}
            {(pubs ?? []).length === 1 ? "publicador" : "publicadores"}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div className="relative sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Nome, email, grupo ou telefone…"
              aria-label="Pesquisar publicadores"
              className="field-input h-10 min-h-0 w-full pl-9 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PublisherStatus | "")}
            aria-label="Filtrar por estado"
            className="field-input h-10 min-h-0 w-full text-sm"
          >
            <option value="">Todos os estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
          <select
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filtrar por grupo"
            className="field-input h-10 min-h-0 w-full text-sm"
          >
            <option value="">Todos os grupos</option>
            {groups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <select
            value={privilegeFilter}
            onChange={(e) => setPrivilegeFilter(e.target.value as Privilege | "")}
            aria-label="Filtrar por privilégio"
            className="field-input h-10 min-h-0 w-full text-sm"
          >
            <option value="">Todos os privilégios</option>
            {ALL_PRIVILEGES.map((p) => (
              <option key={p} value={p}>
                {PRIVILEGE_LABEL[p]}
              </option>
            ))}
          </select>
          <select
            value={genderFilter}
            onChange={(e) => setGenderFilter(e.target.value as "male" | "female" | "")}
            aria-label="Filtrar por sexo"
            className="field-input h-10 min-h-0 w-full text-sm"
          >
            <option value="">Todos</option>
            <option value="male">Masculino</option>
            <option value="female">Feminino</option>
          </select>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-3 text-sm font-semibold text-primary hover:underline"
          >
            Limpar filtros
          </button>
        )}
      </Panel>

      <Panel className="overflow-hidden">
        {loading ? (
          <Spinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Nome</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Grupo</th>
                  <th className="px-4 py-3 font-semibold">Privilégios</th>
                  <th className="px-4 py-3 font-semibold">Código pessoal</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-muted">
                      Sem resultados.
                    </td>
                  </tr>
                )}
                {filtered.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setViewing(p)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setViewing(p);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Ver detalhes de ${p.name}`}
                    className="cursor-pointer border-t border-border hover:bg-surface-2 focus:bg-surface-2"
                  >
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5 font-semibold text-ink">
                        {p.name}
                        {p.isHeadOfFamily && <Badge tone="warning">Chefe</Badge>}
                      </div>
                      {p.email && <div className="text-xs text-muted">{p.email}</div>}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={p.status}>{STATUS_LABEL[p.status]}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{p.group ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-1">
                        {p.privileges.length === 0 && <span className="text-muted">—</span>}
                        {p.privileges.map((x) => (
                          <span
                            key={x}
                            className="rounded bg-surface-2 px-1.5 py-0.5 text-[11px] text-ink"
                          >
                            {PRIVILEGE_LABEL[x]}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <MaskedCode code={p.personalCode} />
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setModal({ mode: "edit", item: p });
                        }}
                        aria-label={`Editar ${p.name}`}
                        className="grid h-8 w-8 place-items-center rounded text-muted hover:bg-surface-2 hover:text-ink"
                      >
                        <Icon name="edit" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDelete(p);
                        }}
                        aria-label={`Eliminar ${p.name}`}
                        className="ml-1 grid h-8 w-8 place-items-center rounded text-muted hover:bg-danger/10 hover:text-danger"
                      >
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {viewed && (
        <Modal title={viewed.name} onClose={() => setViewing(null)}>
          <PublisherDetail
            publisher={viewed}
            onEdit={() => {
              setViewing(null);
              setModal({ mode: "edit", item: viewed });
            }}
            onDelete={() => void handleDelete(viewed)}
          />
        </Modal>
      )}

      {modal && (
        <Modal
          title={modal.mode === "create" ? "Adicionar publicador" : "Editar publicador"}
          onClose={() => setModal(null)}
        >
          <PublisherForm
            initial={modal.mode === "edit" ? modal.item : undefined}
            onSave={handleSave}
            onCancel={() => setModal(null)}
          />
        </Modal>
      )}
    </AdminPage>
  );
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-border py-3 last:border-0">
      <dt className="text-[11px] font-semibold uppercase tracking-widest text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{children}</dd>
    </div>
  );
}

function PublisherDetail({
  publisher: p,
  onEdit,
  onDelete,
}: {
  publisher: AdminPublisher;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const initial = p.name.trim().charAt(0).toUpperCase();

  return (
    <div>
      <div className="mb-5 flex items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-primary text-lg font-bold text-[rgb(var(--c-primary-ink))]">
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-lg font-bold text-ink">{p.name}</span>
            {p.isHeadOfFamily && <Badge tone="warning">Chefe de família</Badge>}
          </div>
          <div className="mt-1">
            <Badge tone={p.status}>{STATUS_LABEL[p.status]}</Badge>
          </div>
        </div>
      </div>

      <dl className="divide-y divide-border rounded-xl border border-border px-4">
        <DetailRow label="Sexo">
          {p.gender === "male" ? "Masculino" : "Feminino"}
        </DetailRow>
        <DetailRow label="Grupo de serviço">{p.group ?? "—"}</DetailRow>
        <DetailRow label="Email">
          {p.email ? (
            <a href={`mailto:${p.email}`} className="text-primary hover:underline">
              {p.email}
            </a>
          ) : (
            "—"
          )}
        </DetailRow>
        <DetailRow label="Telefone">
          {p.phone ? (
            <a href={`tel:${p.phone.replace(/\s/g, "")}`} className="text-primary hover:underline">
              {p.phone}
            </a>
          ) : (
            "—"
          )}
        </DetailRow>
        <DetailRow label="Privilégios">
          {p.privileges.length === 0 ? (
            <span className="text-muted">Nenhum</span>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {p.privileges.map((x) => (
                <span
                  key={x}
                  className="rounded-md bg-surface-2 px-2 py-0.5 text-xs font-medium text-ink"
                >
                  {PRIVILEGE_LABEL[x]}
                </span>
              ))}
            </div>
          )}
        </DetailRow>
        <DetailRow label="Código pessoal">
          <MaskedCode code={p.personalCode} />
        </DetailRow>
        {p.notes && (
          <DetailRow label="Notas">
            <p className="whitespace-pre-wrap text-muted">{p.notes}</p>
          </DetailRow>
        )}
      </dl>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onDelete} className="btn-ghost px-4 text-danger">
          Eliminar
        </button>
        <button type="button" onClick={onEdit} className="btn-primary px-4">
          Editar
        </button>
      </div>
    </div>
  );
}

function PublisherForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: AdminPublisher;
  onSave: (form: Omit<AdminPublisher, "id" | "personalCode">) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [status, setStatus] = useState<PublisherStatus>(initial?.status ?? "active");
  const [gender, setGender] = useState<"male" | "female">(initial?.gender ?? "male");
  const [group, setGroup] = useState(initial?.group ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [privileges, setPrivileges] = useState<Privilege[]>(initial?.privileges ?? []);
  const [isHead, setIsHead] = useState(initial?.isHeadOfFamily ?? false);
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function togglePriv(p: Privilege) {
    setPrivileges((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p],
    );
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      status,
      gender,
      group: group.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      privileges,
      isHeadOfFamily: isHead,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="pf-name" className="field-label">Nome completo</label>
        <input id="pf-name" value={name} onChange={(e) => setName(e.target.value)} className="field-input" required autoFocus />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="pf-status" className="field-label">Estado</label>
          <select id="pf-status" value={status} onChange={(e) => setStatus(e.target.value as PublisherStatus)} className="field-input">
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pf-gender" className="field-label">Sexo</label>
          <select id="pf-gender" value={gender} onChange={(e) => setGender(e.target.value as "male" | "female")} className="field-input">
            <option value="male">Masculino</option>
            <option value="female">Feminino</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="pf-group" className="field-label">Grupo de serviço</label>
        <input id="pf-group" value={group} onChange={(e) => setGroup(e.target.value)} placeholder="ex.: Grupo 3 — Centro" className="field-input" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="pf-email" className="field-label">Email</label>
          <input id="pf-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field-input" />
        </div>
        <div>
          <label htmlFor="pf-phone" className="field-label">Telefone</label>
          <input id="pf-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="field-input" />
        </div>
      </div>

      <div>
        <span className="field-label">Privilégios</span>
        <div className="flex flex-wrap gap-1.5">
          {ALL_PRIVILEGES.map((p) => {
            const active = privileges.includes(p);
            return (
              <button
                key={p}
                type="button"
                onClick={() => togglePriv(p)}
                aria-pressed={active}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-primary bg-primary text-[rgb(var(--c-primary-ink))]"
                    : "border-border bg-surface text-muted hover:bg-surface-2"
                }`}
              >
                {PRIVILEGE_LABEL[p]}
              </button>
            );
          })}
        </div>
      </div>

      <label className="flex items-center gap-2.5">
        <input type="checkbox" checked={isHead} onChange={(e) => setIsHead(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--c-primary))]" />
        <span className="text-sm text-ink">Chefe de família</span>
      </label>

      <div>
        <label htmlFor="pf-notes" className="field-label">Notas (opcional)</label>
        <textarea id="pf-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="field-input py-2" />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-ghost px-4">Cancelar</button>
        <button type="submit" className="btn-primary px-4">Guardar</button>
      </div>
    </form>
  );
}
