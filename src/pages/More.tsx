import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Icon, type IconName } from "@/components/Icon";
import { PageHeader } from "@/components/ui";

interface Item {
  to: string;
  label: string;
  desc: string;
  icon: IconName;
}

const groups: { title: string; items: Item[] }[] = [
  {
    title: "Reuniões e serviço",
    items: [
      { to: "/agenda", label: "Agendas das reuniões", desc: "Programa semanal", icon: "calendar" },
      { to: "/deveres", label: "Deveres", desc: "Indicador, som, limpeza…", icon: "duty" },
      { to: "/servico/grupos", label: "Grupos de serviço", desc: "Contactos", icon: "group" },
      { to: "/servico/historico", label: "Histórico de serviço", desc: "Ano atual", icon: "history" },
    ],
  },
  {
    title: "Território e literatura",
    items: [
      { to: "/territorios", label: "Territórios", desc: "Mapas designados", icon: "territory" },
      { to: "/literatura", label: "Pedidos de literatura", desc: "Solicitar itens", icon: "literature" },
    ],
  },
  {
    title: "Pessoal",
    items: [
      { to: "/quadro", label: "Quadro de informações", desc: "Anúncios, cartas e documentos", icon: "board" },
      { to: "/ausencias", label: "Períodos de ausência", desc: "Comunicar indisponibilidade", icon: "away" },
      { to: "/perfil", label: "O meu perfil", desc: "Dados pessoais", icon: "user" },
      { to: "/definicoes", label: "Definições", desc: "Tema, notificações, acessibilidade", icon: "settings" },
    ],
  },
];

export default function More() {
  const { signOut, demoMode, isAdmin } = useAuth();

  return (
    <div>
      <PageHeader title="Mais" subtitle="Todas as funcionalidades" icon="grid" />

      <div className="space-y-6">
        {isAdmin && (
          <Link
            to="/admin"
            className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary-soft p-4 text-primary transition active:opacity-80"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary text-[rgb(var(--c-primary-ink))]">
              <Icon name="dashboard" className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="font-semibold">Painel de administração</p>
              <p className="text-sm text-primary/80">Gerir a congregação</p>
            </div>
            <Icon name="arrow-right" className="h-5 w-5" />
          </Link>
        )}
        {groups.map((group) => (
          <section key={group.title}>
            <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
              {group.title}
            </h2>
            <ul className="card divide-y divide-border overflow-hidden">
              {group.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="flex items-center gap-3 p-4 transition active:bg-surface-2"
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Icon name={item.icon} className="h-5 w-5" />
                    </span>
                    <div className="flex-1">
                      <p className="font-semibold text-ink">{item.label}</p>
                      <p className="text-sm text-muted">{item.desc}</p>
                    </div>
                    <Icon name="chevron" className="h-5 w-5 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <button onClick={signOut} className="btn-ghost w-full text-danger">
          <Icon name="logout" className="h-5 w-5" />
          Terminar sessão
        </button>

        <p className="pb-2 text-center text-xs text-muted">
          JW App · v0.1.0 {demoMode && "· modo demonstração"}
        </p>
      </div>
    </div>
  );
}
