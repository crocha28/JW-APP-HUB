import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { adminService } from "@/admin/adminService";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { PersonSelect } from "@/admin/fields";
import { AdminEmpty, AdminPage, Modal, Panel } from "@/admin/ui";
import type { ServiceGroup } from "@/lib/types";

type FormState = Omit<ServiceGroup, "id">;

type ModalState = { mode: "create" } | { mode: "edit"; item: ServiceGroup } | null;

export default function AdminGroups() {
  const { data: groups, loading, setData } = useAsync(() => dataService.getServiceGroups());
  const { data: publishers, loading: loadingPublishers } = useAsync(() =>
    adminService.getPublishers(),
  );
  const [viewing, setViewing] = useState<ServiceGroup | null>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const publisherNames = useMemo(
    () => (publishers ?? []).map((p) => p.name).sort((a, b) => a.localeCompare(b, "pt")),
    [publishers],
  );

  const phoneByName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of publishers ?? []) {
      if (p.phone) map.set(p.name, p.phone);
    }
    return map;
  }, [publishers]);

  const viewed = viewing
    ? (groups ?? []).find((g) => g.id === viewing.id) ?? viewing
    : null;

  async function handleSave(form: FormState) {
    const payload: FormState = {
      ...form,
      name: form.name.trim(),
      overseer: form.overseer.trim(),
      overseerPhone: form.overseerPhone.trim(),
      assistant: form.assistant?.trim() || undefined,
      members: form.members.filter((m) => m !== form.overseer),
    };
    if (modal?.mode === "edit") {
      const updated = await dataService.updateServiceGroup(modal.item.id, payload);
      setData(updated);
      if (viewing?.id === modal.item.id) {
        setViewing(updated.find((g) => g.id === modal.item.id) ?? null);
      }
    } else {
      const updated = await dataService.createServiceGroup(payload);
      setData(updated);
    }
    setModal(null);
  }

  async function handleDelete(g: ServiceGroup) {
    if (!window.confirm(`Eliminar ${g.name}?`)) return;
    const updated = await dataService.deleteServiceGroup(g.id);
    setData(updated);
    if (viewing?.id === g.id) setViewing(null);
  }

  return (
    <AdminPage
      title="Grupos de Serviço"
      subtitle="Composição, superintendentes e ajudantes de grupo."
      actions={
        <button
          type="button"
          onClick={() => setModal({ mode: "create" })}
          className="btn-primary px-4 text-sm"
        >
          <Icon name="plus" className="h-4 w-4" /> Novo grupo
        </button>
      }
    >
      {loading ? (
        <Spinner />
      ) : (groups ?? []).length === 0 ? (
        <Panel className="p-8">
          <AdminEmpty icon="group" text="Ainda não há grupos de serviço." />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(groups ?? []).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setViewing(g)}
              className="rounded-2xl border border-border bg-surface p-5 text-left transition hover:border-primary/40 hover:bg-surface-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-ink">{g.name}</h3>
                <Icon name="chevron" className="h-5 w-5 shrink-0 text-muted" />
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <Icon name="user" className="h-4 w-4" />
                {g.overseer}
              </p>
              <p className="mt-2 text-xs text-muted">
                {g.members.length} {g.members.length === 1 ? "publicador" : "publicadores"}
              </p>
            </button>
          ))}
        </div>
      )}

      {viewed && (
        <Modal title={viewed.name} onClose={() => setViewing(null)}>
          <GroupDetail
            group={viewed}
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
          title={modal.mode === "create" ? "Novo grupo de serviço" : "Editar grupo"}
          wide
          onClose={() => setModal(null)}
        >
          <GroupForm
            initial={modal.mode === "edit" ? modal.item : undefined}
            publisherNames={publisherNames}
            phoneByName={phoneByName}
            loadingNames={loadingPublishers}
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

function GroupDetail({
  group: g,
  onEdit,
  onDelete,
}: {
  group: ServiceGroup;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const allMembers = [g.overseer, ...g.members.filter((m) => m !== g.overseer)];

  return (
    <div>
      <dl className="divide-y divide-border rounded-xl border border-border px-4">
        <DetailRow label="Superintendente de grupo">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">{g.overseer}</span>
            <a
              href={`tel:${g.overseerPhone.replace(/\s/g, "")}`}
              className="inline-flex items-center gap-1.5 text-primary hover:underline"
            >
              <Icon name="phone" className="h-4 w-4" />
              {g.overseerPhone}
            </a>
          </div>
        </DetailRow>
        <DetailRow label="Ajudante de grupo">{g.assistant ?? "—"}</DetailRow>
        <DetailRow label="Membros">
          {allMembers.length === 0 ? (
            <span className="text-muted">Nenhum</span>
          ) : (
            <ul className="space-y-1.5">
              {allMembers.map((m) => (
                <li key={m} className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs ${
                      m === g.overseer
                        ? "bg-primary-soft font-semibold text-primary"
                        : "bg-surface-2 text-ink"
                    }`}
                  >
                    {m}
                    {m === g.overseer && " · Superintendente"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </DetailRow>
        <DetailRow label="Total de publicadores">{allMembers.length}</DetailRow>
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

function GroupForm({
  initial,
  publisherNames,
  phoneByName,
  loadingNames,
  onSave,
  onCancel,
}: {
  initial?: ServiceGroup;
  publisherNames: string[];
  phoneByName: Map<string, string>;
  loadingNames: boolean;
  onSave: (form: FormState) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [overseer, setOverseer] = useState(initial?.overseer ?? "");
  const [overseerPhone, setOverseerPhone] = useState(initial?.overseerPhone ?? "");
  const [assistant, setAssistant] = useState(initial?.assistant ?? "");
  const [members, setMembers] = useState<string[]>(initial?.members ?? []);

  function pickOverseer(value: string) {
    setOverseer(value);
    const phone = phoneByName.get(value);
    if (phone) setOverseerPhone(phone);
    setMembers((prev) => prev.filter((m) => m !== value));
  }

  function toggleMember(m: string) {
    if (m === overseer) return;
    setMembers((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m],
    );
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !overseer.trim() || !overseerPhone.trim()) return;
    onSave({
      name,
      overseer,
      overseerPhone,
      assistant: assistant || undefined,
      members,
    });
  }

  const memberCandidates = publisherNames.filter((n) => n !== overseer);

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="gf-name" className="field-label">
          Nome do grupo
        </label>
        <input
          id="gf-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="ex.: Grupo 3 — Centro"
          className="field-input"
          required
          autoFocus
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PersonSelect
          label="Superintendente"
          value={overseer}
          names={publisherNames}
          loading={loadingNames}
          onChange={pickOverseer}
        />
        <div>
          <label htmlFor="gf-phone" className="field-label">
            Telefone do superintendente
          </label>
          <input
            id="gf-phone"
            value={overseerPhone}
            onChange={(e) => setOverseerPhone(e.target.value)}
            className="field-input"
            required
          />
        </div>
      </div>

      <PersonSelect
        label="Ajudante (opcional)"
        value={assistant}
        names={publisherNames.filter((n) => n !== overseer)}
        loading={loadingNames}
        onChange={setAssistant}
      />

      <div>
        <span className="field-label">Membros do grupo</span>
        {loadingNames ? (
          <p className="text-sm text-muted">A carregar publicadores…</p>
        ) : memberCandidates.length === 0 ? (
          <p className="text-sm text-muted">Adiciona publicadores antes de compor o grupo.</p>
        ) : (
          <div className="mt-2 flex max-h-48 flex-wrap gap-1.5 overflow-y-auto rounded-xl border border-border p-3">
            {memberCandidates.map((m) => {
              const active = members.includes(m);
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMember(m)}
                  aria-pressed={active}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? "border-primary bg-primary text-[rgb(var(--c-primary-ink))]"
                      : "border-border bg-surface text-muted hover:bg-surface-2"
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        )}
        <p className="mt-1.5 text-xs text-muted">
          O superintendente não precisa de ser selecionado — é incluído automaticamente.
        </p>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-ghost px-4">
          Cancelar
        </button>
        <button type="submit" className="btn-primary px-4">
          Guardar
        </button>
      </div>
    </form>
  );
}
