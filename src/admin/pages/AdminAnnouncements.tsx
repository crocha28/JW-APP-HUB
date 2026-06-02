import { useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Modal, Panel } from "@/admin/ui";
import { capitalize, formatDate } from "@/lib/format";

export default function AdminAnnouncements() {
  const { user } = useAuth();
  const actor = user?.name ?? "Administrador";
  const { data, loading, setData } = useAsync(() => adminService.getAnnouncements());
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setSaving(true);
    const updated = await adminService.createAnnouncement(
      { title: title.trim(), body: body.trim(), pinned },
      actor,
    );
    setData(updated);
    setTitle("");
    setBody("");
    setPinned(false);
    setSaving(false);
    setOpen(false);
  }

  async function remove(id: string) {
    setData(await adminService.deleteAnnouncement(id));
  }

  return (
    <AdminPage
      title="Anúncios"
      subtitle="Comunicações publicadas no quadro da congregação."
      actions={
        <button onClick={() => setOpen(true)} className="btn-primary px-4 text-sm">
          <Icon name="plus" className="h-4 w-4" /> Novo anúncio
        </button>
      }
    >
      {loading || !data ? (
        <Spinner />
      ) : (
        <div className="space-y-3">
          {data.map((a) => (
            <Panel key={a.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-lg font-semibold text-ink">{a.title}</h3>
                    {a.pinned && <Badge tone="accent">Fixado</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-muted">{a.body}</p>
                  <p className="mt-2 text-xs text-muted">{capitalize(formatDate(a.date))}</p>
                </div>
                <button
                  onClick={() => remove(a.id)}
                  aria-label="Eliminar anúncio"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"
                >
                  <Icon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </Panel>
          ))}
        </div>
      )}

      {open && (
        <Modal title="Novo anúncio" onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="an-title" className="field-label">Título</label>
              <input id="an-title" value={title} onChange={(e) => setTitle(e.target.value)} className="field-input" required autoFocus />
            </div>
            <div>
              <label htmlFor="an-body" className="field-label">Mensagem</label>
              <textarea id="an-body" value={body} onChange={(e) => setBody(e.target.value)} rows={4} className="field-input py-2" required />
            </div>
            <label className="flex items-center gap-2.5">
              <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="h-4 w-4 accent-[rgb(var(--c-primary))]" />
              <span className="text-sm text-ink">Fixar no topo do quadro</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-4">Cancelar</button>
              <button type="submit" className="btn-primary px-4" disabled={saving}>
                {saving ? "A publicar…" : "Publicar"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AdminPage>
  );
}
