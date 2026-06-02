import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, Badge, Panel } from "@/admin/ui";
import { formatShort } from "@/lib/format";
import type { AdminDocument } from "@/admin/adminTypes";

const categoryLabel: Record<AdminDocument["category"], string> = {
  carta: "Carta",
  formulario: "Formulário",
  horario: "Horário",
  outro: "Outro",
};

export default function AdminDocuments() {
  const { data, loading } = useAsync(() => adminService.getDocuments());

  return (
    <AdminPage
      title="Documentos"
      subtitle="Ficheiros partilhados com a congregação."
      actions={
        <button className="btn-primary px-4 text-sm">
          <Icon name="plus" className="h-4 w-4" /> Carregar
        </button>
      }
    >
      {loading ? (
        <Spinner />
      ) : (
        <div className="space-y-2">
          {(data ?? []).map((d) => (
            <Panel key={d.id} className="flex items-center gap-3 p-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                <Icon name="doc" className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{d.title}</p>
                <p className="text-xs text-muted">
                  {d.fileName} · {formatShort(d.uploadedAt)}
                </p>
              </div>
              <Badge tone="neutral">{categoryLabel[d.category]}</Badge>
            </Panel>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
