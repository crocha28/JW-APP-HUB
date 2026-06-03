import { useMemo, useState, type FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { ErrorNote, Spinner } from "@/components/ui";
import { AdminEmpty, AdminPage, Badge, Modal, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";
import { formatBytes } from "@/lib/discoursesStorage";
import type { PublicDiscourse } from "@/admin/adminTypes";

export default function AdminDiscourses() {
  const { user } = useAuth();
  const actor = user?.name ?? "Administrador";
  const { data, loading, setData } = useAsync(() => adminService.getDiscourses());
  const [q, setQ] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (data ?? []).filter((d) => {
      if (!needle) return true;
      return (
        String(d.number).includes(needle) ||
        d.title.toLowerCase().includes(needle) ||
        d.fileName?.toLowerCase().includes(needle)
      );
    });
  }, [data, q]);

  const withFile = (data ?? []).filter((d) => d.fileName).length;
  const total = (data ?? []).length;

  async function handleRegisterSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData(e.currentTarget);
      const number = Number(fd.get("number"));
      const title = String(fd.get("title") ?? "").trim();
      const notes = String(fd.get("notes") ?? "").trim();

      if (!number || number < 1) throw new Error("Introduz um número de discurso válido.");
      if (!title) throw new Error("Introduz o título do discurso.");

      setData(
        await adminService.addDiscourse({ number, title, notes: notes || undefined }, actor),
      );
      setRegisterOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao guardar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReplaceFile(d: PublicDiscourse, file: File) {
    setError(null);
    try {
      setData(await adminService.uploadDiscourseFile(d.id, file, actor));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar ficheiro.");
    }
  }

  async function handleDelete(d: PublicDiscourse) {
    if (!confirm(`Eliminar o discurso n.º ${d.number}?`)) return;
    setData(await adminService.deleteDiscourse(d.id, actor));
  }

  function downloadFile(d: PublicDiscourse) {
    if (!d.fileData || !d.fileName) return;
    const a = document.createElement("a");
    a.href = d.fileData;
    a.download = d.fileName;
    a.click();
  }

  return (
    <AdminPage
      title="Discursos"
      subtitle="Biblioteca de discursos públicos — carrega os PDFs ou documentos disponíveis."
      actions={
        <button
          type="button"
          className="btn-primary px-4 text-sm"
          onClick={() => {
            setRegisterOpen(true);
            setError(null);
          }}
        >
          <Icon name="plus" className="h-4 w-4" /> Registar discurso
        </button>
      }
    >
      {error && (
        <div className="mb-4">
          <ErrorNote message={error} />
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            Total
          </p>
          <p className="font-display text-2xl font-bold text-ink">{total}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            Com ficheiro
          </p>
          <p className="font-display text-2xl font-bold text-success">{withFile}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">
            Por carregar
          </p>
          <p className="font-display text-2xl font-bold text-warning">{total - withFile}</p>
        </Panel>
      </div>

      <Panel className="mb-4 p-4">
        <label htmlFor="discourse-search" className="field-label">
          Pesquisar
        </label>
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            id="discourse-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Número, título ou nome do ficheiro…"
            className="field-input h-10 min-h-0 w-full pl-9 text-sm"
          />
        </div>
      </Panel>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <AdminEmpty
          icon="speaker"
          text={
            total === 0
              ? "Ainda não há discursos. Usa «Registar discurso» e depois carrega o ficheiro em cada linha."
              : "Nenhum discurso corresponde à pesquisa."
          }
        />
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-widest text-muted">
                  <th className="px-4 py-3 font-semibold">N.º</th>
                  <th className="px-4 py-3 font-semibold">Título</th>
                  <th className="px-4 py-3 font-semibold">Ficheiro</th>
                  <th className="px-4 py-3 font-semibold">Carregado</th>
                  <th className="px-4 py-3 font-semibold">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="border-t border-border hover:bg-surface-2">
                    <td className="px-4 py-2.5 font-mono font-semibold text-ink">
                      {d.number}
                    </td>
                    <td className="px-4 py-2.5">
                      <p className="font-semibold text-ink">{d.title}</p>
                      {d.notes && (
                        <p className="mt-0.5 text-xs text-muted">{d.notes}</p>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {d.fileName ? (
                        <span className="text-ink">
                          {d.fileName}
                          {d.fileSize ? (
                            <span className="text-muted"> · {formatBytes(d.fileSize)}</span>
                          ) : null}
                        </span>
                      ) : (
                        <Badge tone="warning">Sem ficheiro</Badge>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-muted">
                      {d.uploadedAt ? formatShort(d.uploadedAt) : "—"}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap justify-end gap-1">
                        {d.fileData && (
                          <button
                            type="button"
                            onClick={() => downloadFile(d)}
                            className="rounded-lg px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/10"
                          >
                            Transferir
                          </button>
                        )}
                        <label className="cursor-pointer rounded-lg px-2 py-1 text-xs font-semibold text-muted hover:bg-surface-2 hover:text-ink">
                          {d.fileName ? "Substituir" : "Carregar"}
                          <input
                            type="file"
                            className="sr-only"
                            accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) void handleReplaceFile(d, f);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => void handleDelete(d)}
                          className="rounded-lg px-2 py-1 text-xs font-semibold text-danger hover:bg-danger/10"
                          aria-label={`Eliminar discurso ${d.number}`}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <p className="text-xs text-muted">
        Os ficheiros ficam guardados neste browser (modo demonstração). Quando ligares o
        Supabase ou outro armazenamento, o upload passará para a nuvem sem alterar esta página.
      </p>

      {registerOpen && (
        <Modal
          title="Registar discurso"
          onClose={() => !submitting && setRegisterOpen(false)}
        >
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label htmlFor="dc-number" className="field-label">
                Número do discurso
              </label>
              <input
                id="dc-number"
                name="number"
                type="number"
                min={1}
                required
                className="field-input"
              />
            </div>

            <div>
              <label htmlFor="dc-title" className="field-label">
                Título
              </label>
              <input
                id="dc-title"
                name="title"
                required
                className="field-input"
                placeholder="Ex.: Como manter a esperança viva?"
              />
            </div>

            <div>
              <label htmlFor="dc-notes" className="field-label">
                Notas (opcional)
              </label>
              <textarea
                id="dc-notes"
                name="notes"
                rows={2}
                className="field-input py-2"
                placeholder="Observações internas…"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit" className="btn-primary flex-1" disabled={submitting}>
                {submitting ? "A guardar…" : "Registar"}
              </button>
              <button
                type="button"
                className="btn-ghost"
                disabled={submitting}
                onClick={() => setRegisterOpen(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        </Modal>
      )}
    </AdminPage>
  );
}
