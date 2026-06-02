import { adminService } from "@/admin/adminService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Spinner } from "@/components/ui";
import { AdminPage, Panel } from "@/admin/ui";

const fmt = new Intl.DateTimeFormat("pt-PT", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

export default function AdminAudit() {
  const { data, loading } = useAsync(() => adminService.getAudit());

  return (
    <AdminPage title="Registo de Auditoria" subtitle="Ações realizadas no painel de administração.">
      {loading ? (
        <Spinner />
      ) : (
        <Panel className="p-2">
          <ul className="divide-y divide-border">
            {(data ?? []).map((e) => (
              <li key={e.id} className="flex items-center gap-3 px-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-muted">
                  <Icon name="scroll" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-ink">
                    <span className="font-semibold">{e.actor}</span> · {e.action}
                  </p>
                  <p className="truncate text-xs text-muted">{e.target}</p>
                </div>
                <span className="shrink-0 text-xs text-muted">{fmt.format(new Date(e.at))}</span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </AdminPage>
  );
}
