import { useMemo, useRef, useState, type FormEvent } from "react";
import { adminService } from "@/admin/adminService";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import {
  TerritoryPhotoModal,
  TerritoryPhotoPreview,
  TerritoryPhotoThumb,
} from "@/components/territory/TerritoryPhoto";
import { ErrorNote, Spinner } from "@/components/ui";
import { PersonSelect } from "@/admin/fields";
import { AdminEmpty, AdminPage, Badge, Modal, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";
import { formatBytes } from "@/lib/discoursesStorage";
import type { Territory, TerritoryStatus } from "@/lib/types";

const tone: Record<TerritoryStatus, "primary" | "warning" | "success" | "neutral"> = {
  disponivel: "neutral",
  ativo: "primary",
  por_devolver: "warning",
  concluido: "success",
};

const statusLabel: Record<TerritoryStatus, string> = {
  disponivel: "Disponível",
  ativo: "Ativo",
  por_devolver: "Por devolver",
  concluido: "Concluído",
};

type CatalogForm = Pick<Territory, "code" | "name" | "notes" | "mapUrl">;
type ModalState =
  | { mode: "create" }
  | { mode: "edit"; item: Territory }
  | { mode: "assign"; item: Territory }
  | null;

type Filter = "todos" | TerritoryStatus;

export default function AdminTerritories() {
  const { data, loading, setData } = useAsync(() => dataService.getTerritories());
  const { data: publishers, loading: loadingPublishers } = useAsync(() =>
    adminService.getPublishers(),
  );
  const [modal, setModal] = useState<ModalState>(null);
  const [viewingPhoto, setViewingPhoto] = useState<Territory | null>(null);
  const [filter, setFilter] = useState<Filter>("todos");
  const [error, setError] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);

  const publisherNames = useMemo(
    () => (publishers ?? []).map((p) => p.name).sort((a, b) => a.localeCompare(b, "pt")),
    [publishers],
  );

  const stats = useMemo(() => {
    const list = data ?? [];
    return {
      total: list.length,
      disponivel: list.filter((t) => t.status === "disponivel").length,
      atribuidos: list.filter((t) => t.status === "ativo" || t.status === "por_devolver").length,
    };
  }, [data]);

  const filtered = useMemo(() => {
    const list = data ?? [];
    if (filter === "todos") return list;
    return list.filter((t) => t.status === filter);
  }, [data, filter]);

  async function run<T>(fn: () => Promise<T>) {
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocorreu um erro.");
      return null;
    }
  }

  async function handleSaveCatalog(form: CatalogForm, photoFile?: File) {
    const payload = {
      code: form.code.trim(),
      name: form.name.trim(),
      notes: form.notes?.trim(),
      mapUrl: form.mapUrl?.trim(),
    };
    let updated = await run(async () => {
      if (modal?.mode === "edit") {
        return dataService.updateTerritory(modal.item.id, payload);
      }
      return dataService.createTerritory(payload);
    });
    if (updated && photoFile) {
      const code = payload.code.toUpperCase();
      const target =
        modal?.mode === "edit"
          ? updated.find((t) => t.id === modal.item.id)
          : updated.find((t) => t.code.toUpperCase() === code);
      if (target) {
        updated =
          (await run(() => dataService.uploadTerritoryPhoto(target.id, photoFile))) ?? updated;
      }
    }
    if (updated) {
      setData(updated);
      setModal(null);
    }
  }

  async function handleUploadPhoto(id: string, file: File) {
    const updated = await run(() => dataService.uploadTerritoryPhoto(id, file));
    if (updated) setData(updated);
  }

  function triggerUpload(id: string) {
    setUploadTargetId(id);
    uploadInputRef.current?.click();
  }

  async function onUploadInputChange(file: File | undefined) {
    if (!file || !uploadTargetId) return;
    await handleUploadPhoto(uploadTargetId, file);
    setUploadTargetId(null);
    if (uploadInputRef.current) uploadInputRef.current.value = "";
  }

  async function handleAssign(id: string, assignedTo: string, dueAt: string) {
    const updated = await run(() =>
      dataService.assignTerritory(id, {
        assignedTo,
        dueAt: dueAt || undefined,
      }),
    );
    if (updated) {
      setData(updated);
      setModal(null);
    }
  }

  async function handleReturn(id: string) {
    if (!window.confirm("Registar devolução deste território? Ficará disponível no catálogo.")) {
      return;
    }
    const updated = await run(() => dataService.returnTerritory(id));
    if (updated) setData(updated);
  }

  async function handleDelete(t: Territory) {
    if (!window.confirm(`Eliminar ${t.code} — ${t.name} do catálogo?`)) return;
    const updated = await run(() => dataService.deleteTerritory(t.id));
    if (updated) setData(updated);
  }

  const filters: { id: Filter; label: string }[] = [
    { id: "todos", label: "Todos" },
    { id: "disponivel", label: "Disponíveis" },
    { id: "ativo", label: "Ativos" },
    { id: "por_devolver", label: "Por devolver" },
  ];

  return (
    <AdminPage
      title="Territórios"
      subtitle="Catálogo da congregação — todos os mapas adicionados ficam guardados neste dispositivo."
      actions={
        <button
          type="button"
          onClick={() => {
            setError(null);
            setModal({ mode: "create" });
          }}
          className="btn-primary px-4 text-sm"
        >
          <Icon name="plus" className="h-4 w-4" /> Novo território
        </button>
      }
    >
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          void onUploadInputChange(file);
        }}
      />

      {error && (
        <div className="mb-4">
          <ErrorNote message={error} />
        </div>
      )}

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Panel className="p-4 text-center">
          <p className="text-2xl font-bold text-ink">{stats.total}</p>
          <p className="text-xs text-muted">No catálogo</p>
        </Panel>
        <Panel className="p-4 text-center">
          <p className="text-2xl font-bold text-ink">{stats.disponivel}</p>
          <p className="text-xs text-muted">Disponíveis</p>
        </Panel>
        <Panel className="p-4 text-center">
          <p className="text-2xl font-bold text-ink">{stats.atribuidos}</p>
          <p className="text-xs text-muted">Atribuídos</p>
        </Panel>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              filter === f.id
                ? "border-primary bg-primary-soft text-primary"
                : "border-border text-muted hover:bg-surface-2"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : (data ?? []).length === 0 ? (
        <Panel className="p-8">
          <AdminEmpty
            icon="territory"
            text="Ainda não há territórios no catálogo. Adiciona o primeiro mapa."
          />
        </Panel>
      ) : filtered.length === 0 ? (
        <Panel className="p-8">
          <AdminEmpty icon="territory" text="Nenhum território com este filtro." />
        </Panel>
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">Mapa</th>
                  <th className="px-4 py-3 font-semibold">Código</th>
                  <th className="px-4 py-3 font-semibold">Nome</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Atribuído a</th>
                  <th className="px-4 py-3 font-semibold">Desde</th>
                  <th className="px-4 py-3 font-semibold">Devolver até</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5">
                      <TerritoryPhotoThumb
                        territory={t}
                        size="sm"
                        onClick={t.photoData ? () => setViewingPhoto(t) : undefined}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-mono text-ink">{t.code}</td>
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-ink">{t.name}</span>
                      {t.notes && (
                        <p className="mt-0.5 max-w-xs truncate text-xs text-muted">{t.notes}</p>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={tone[t.status]}>{statusLabel[t.status]}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-muted">{t.assignedTo ?? "—"}</td>
                    <td className="px-4 py-2.5 text-muted">
                      {t.assignedAt ? formatShort(t.assignedAt) : "—"}
                    </td>
                    <td className="px-4 py-2.5 text-muted">
                      {t.dueAt ? formatShort(t.dueAt) : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1">
                        {t.photoData && (
                          <button
                            type="button"
                            onClick={() => setViewingPhoto(t)}
                            className="btn-ghost h-8 px-2 text-xs"
                            title="Ver foto"
                          >
                            <Icon name="eye" className="h-3.5 w-3.5 text-primary" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => triggerUpload(t.id)}
                          className="btn-ghost h-8 px-2 text-xs"
                          title={t.photoData ? "Substituir foto" : "Carregar foto"}
                        >
                          <Icon name="upload" className="h-3.5 w-3.5 text-primary" />
                        </button>
                        {t.status === "disponivel" && (
                          <button
                            type="button"
                            onClick={() => {
                              setError(null);
                              setModal({ mode: "assign", item: t });
                            }}
                            className="btn-ghost h-8 px-2 text-xs"
                            title="Atribuir"
                          >
                            <Icon name="user" className="h-3.5 w-3.5 text-primary" />
                          </button>
                        )}
                        {(t.status === "ativo" || t.status === "por_devolver") && (
                          <button
                            type="button"
                            onClick={() => handleReturn(t.id)}
                            className="btn-ghost h-8 px-2 text-xs"
                            title="Devolver"
                          >
                            <Icon name="check" className="h-3.5 w-3.5 text-success" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setModal({ mode: "edit", item: t });
                          }}
                          className="btn-ghost h-8 px-2 text-xs"
                          title="Editar"
                        >
                          <Icon name="edit" className="h-3.5 w-3.5 text-primary" />
                        </button>
                        {t.status === "disponivel" && (
                          <button
                            type="button"
                            onClick={() => handleDelete(t)}
                            className="btn-ghost h-8 px-2 text-xs hover:text-danger"
                            title="Eliminar"
                          >
                            <Icon name="trash" className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      {modal?.mode === "create" && (
        <CatalogModal title="Novo território" onClose={() => setModal(null)} onSave={handleSaveCatalog} />
      )}
      {modal?.mode === "edit" && (
        <CatalogModal
          title={`Editar ${modal.item.code}`}
          initial={modal.item}
          onClose={() => setModal(null)}
          onSave={handleSaveCatalog}
        />
      )}
      {modal?.mode === "assign" && (
        <AssignModal
          territory={modal.item}
          names={publisherNames}
          loadingNames={loadingPublishers}
          onClose={() => setModal(null)}
          onAssign={(assignedTo, dueAt) => handleAssign(modal.item.id, assignedTo, dueAt)}
        />
      )}

      {viewingPhoto?.photoData && (
        <TerritoryPhotoModal territory={viewingPhoto} onClose={() => setViewingPhoto(null)} />
      )}
    </AdminPage>
  );
}

function CatalogModal({
  title,
  initial,
  onClose,
  onSave,
}: {
  title: string;
  initial?: Territory;
  onClose: () => void;
  onSave: (form: CatalogForm, photoFile?: File) => Promise<void>;
}) {
  const [code, setCode] = useState(initial?.code ?? "");
  const [name, setName] = useState(initial?.name ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [mapUrl, setMapUrl] = useState(initial?.mapUrl ?? "");
  const [photoFile, setPhotoFile] = useState<File | undefined>();
  const [photoPreview, setPhotoPreview] = useState(initial?.photoData);
  const [saving, setSaving] = useState(false);

  function onPhotoPick(file: File | undefined) {
    setPhotoFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPhotoPreview(url);
    } else {
      setPhotoPreview(initial?.photoData);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onSave({ code, name, notes, mapUrl }, photoFile);
    setSaving(false);
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="t-code">
              Código
            </label>
            <input
              id="t-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="ex.: T-042"
              className="field-input font-mono"
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="t-name">
              Nome / zona
            </label>
            <input
              id="t-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex.: Bairro Norte"
              className="field-input"
              required
            />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="t-notes">
            Notas (opcional)
          </label>
          <input
            id="t-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Referências, limites, etc."
            className="field-input"
          />
        </div>
        <div>
          <label className="field-label" htmlFor="t-map">
            Ligação ao mapa (opcional)
          </label>
          <input
            id="t-map"
            type="url"
            value={mapUrl}
            onChange={(e) => setMapUrl(e.target.value)}
            placeholder="https://…"
            className="field-input"
          />
        </div>
        <div>
          <span className="field-label">Foto do território</span>
          <TerritoryPhotoPreview
            src={photoPreview}
            actions={
              <label className="btn-ghost inline-flex w-full cursor-pointer items-center justify-center gap-2 text-sm">
                <Icon name="upload" className="h-4 w-4 text-primary" />
                {photoPreview ? "Substituir imagem" : "Carregar imagem"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  onChange={(e) => onPhotoPick(e.target.files?.[0])}
                />
              </label>
            }
          />
          <p className="mt-1 text-xs text-muted">JPEG, PNG, WebP ou GIF — máx. {formatBytes(2 * 1024 * 1024)}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1" disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={saving}>
            {saving ? "A guardar…" : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function AssignModal({
  territory,
  names,
  loadingNames,
  onClose,
  onAssign,
}: {
  territory: Territory;
  names: string[];
  loadingNames: boolean;
  onClose: () => void;
  onAssign: (assignedTo: string, dueAt: string) => Promise<void>;
}) {
  const [assignedTo, setAssignedTo] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    await onAssign(assignedTo, dueAt);
    setSaving(false);
  }

  return (
    <Modal title={`Atribuir ${territory.code}`} onClose={onClose}>
      <p className="mb-4 text-sm text-muted">{territory.name}</p>
      <form onSubmit={submit} className="space-y-4">
        <PersonSelect
          label="Publicador"
          value={assignedTo}
          names={names}
          loading={loadingNames}
          onChange={setAssignedTo}
        />
        <div>
          <label className="field-label" htmlFor="t-due">
            Devolver até (opcional)
          </label>
          <input
            id="t-due"
            type="date"
            value={dueAt}
            onChange={(e) => setDueAt(e.target.value)}
            className="field-input"
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className="btn-ghost flex-1" disabled={saving}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary flex-1" disabled={saving || !assignedTo}>
            {saving ? "A atribuir…" : "Atribuir"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
