import { useState, type FormEvent } from "react";
import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, AdminEmpty, Modal, Panel } from "@/admin/ui";

export default function AdminDelegates() {
  const { data, loading, setData } = useAsync(() => adminService.getDelegates());
  const [open, setOpen] = useState(false);
  const [publisher, setPublisher] = useState("");
  const [delegate, setDelegate] = useState("");
  const [scope, setScope] = useState("Designações e relatórios");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!publisher.trim() || !delegate.trim()) return;
    const updated = await adminService.addDelegate({
      publisher: publisher.trim(),
      delegate: delegate.trim(),
      scope,
    });
    setData(updated);
    setPublisher("");
    setDelegate("");
    setOpen(false);
  }

  async function remove(id: string) {
    setData(await adminService.removeDelegate(id));
  }

  return (
    <AdminPage
      title="Delegações"
      subtitle="Permitir que alguém aja em nome de um publicador."
      actions={
        <button onClick={() => setOpen(true)} className="btn-primary px-4 text-sm">
          <Icon name="plus" className="h-4 w-4" /> Nova delegação
        </button>
      }
    >
      {loading ? (
        <Spinner />
      ) : (data?.length ?? 0) === 0 ? (
        <Panel><AdminEmpty icon="user" text="Sem delegações ativas." /></Panel>
      ) : (
        <div className="space-y-2">
          {(data ?? []).map((d) => (
            <Panel key={d.id} className="flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Icon name="user" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">
                  {d.delegate} <span className="text-muted">em nome de</span> {d.publisher}
                </p>
                <p className="text-sm text-muted">{d.scope}</p>
              </div>
              <button
                onClick={() => remove(d.id)}
                aria-label="Remover delegação"
                className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-danger/10 hover:text-danger"
              >
                <Icon name="trash" className="h-4 w-4" />
              </button>
            </Panel>
          ))}
        </div>
      )}

      {open && (
        <Modal title="Nova delegação" onClose={() => setOpen(false)}>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="dg-pub" className="field-label">Publicador</label>
              <input id="dg-pub" value={publisher} onChange={(e) => setPublisher(e.target.value)} className="field-input" required autoFocus />
            </div>
            <div>
              <label htmlFor="dg-del" className="field-label">Delegado</label>
              <input id="dg-del" value={delegate} onChange={(e) => setDelegate(e.target.value)} className="field-input" required />
            </div>
            <div>
              <label htmlFor="dg-scope" className="field-label">Âmbito</label>
              <input id="dg-scope" value={scope} onChange={(e) => setScope(e.target.value)} className="field-input" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost px-4">Cancelar</button>
              <button type="submit" className="btn-primary px-4">Guardar</button>
            </div>
          </form>
        </Modal>
      )}
    </AdminPage>
  );
}
