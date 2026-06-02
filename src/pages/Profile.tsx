import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { dataService } from "@/lib/dataService";
import { useAsync } from "@/hooks/useAsync";
import { Icon } from "@/components/Icon";
import { Chip, PageHeader, Spinner } from "@/components/ui";
import type { Role } from "@/lib/types";

const roleLabel: Record<Role, string> = {
  publicador: "Publicador",
  pioneiro: "Pioneiro Regular",
  servo: "Servo Ministerial",
  anciao: "Ancião",
};

export default function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { data, loading } = useAsync(() => dataService.getCurrentUser());

  async function handleSignOut() {
    await signOut();
    navigate("/login", { replace: true });
  }

  const name = data?.name ?? user?.name ?? "";

  return (
    <div>
      <PageHeader title="O Meu Perfil" icon="user" />

      {loading || !data ? (
        <Spinner />
      ) : (
        <>
          <div className="card flex flex-col items-center gap-3 p-6 text-center">
            <span
              className="grid h-20 w-20 place-items-center rounded-full font-display text-3xl font-bold text-white"
              style={{ background: data.avatarColor ?? "#15514A" }}
            >
              {name.charAt(0).toUpperCase()}
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">{name}</h2>
              <Chip tone="primary">{roleLabel[data.role]}</Chip>
            </div>
          </div>

          <div className="card mt-4 divide-y divide-border">
            <InfoRow icon="letter" label="Email" value={user?.email ?? data.email} />
            {data.phone && (
              <InfoRow icon="phone" label="Telefone" value={data.phone} />
            )}
            {data.group && (
              <InfoRow icon="group" label="Grupo de serviço" value={data.group} />
            )}
          </div>

          <button onClick={handleSignOut} className="btn-ghost mt-6 w-full text-danger">
            <Icon name="logout" className="h-5 w-5" />
            Terminar sessão
          </button>
        </>
      )}
    </div>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: "letter" | "phone" | "group";
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {label}
        </p>
        <p className="font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}
