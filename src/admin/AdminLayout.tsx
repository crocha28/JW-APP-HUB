import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Icon, type IconName } from "@/components/Icon";

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  adminOnly?: boolean;
}

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Área de Trabalho",
    items: [
      { to: "/admin", label: "Painel", icon: "dashboard" },
      { to: "/admin/publicadores", label: "Publicadores", icon: "group" },
    ],
  },
  {
    label: "Nossas reuniões",
    items: [
      { to: "/admin/reunioes", label: "Reuniões", icon: "calendar" },
      { to: "/admin/designacoes", label: "Designações", icon: "list" },
      { to: "/admin/tarefas", label: "Tarefas", icon: "duty" },
    ],
  },
  {
    label: "Pregação",
    items: [
      { to: "/admin/saidas", label: "Saídas ao Campo", icon: "service" },
      { to: "/admin/territorios", label: "Territórios", icon: "territory" },
      { to: "/admin/grupos", label: "Grupos de Serviço", icon: "group" },
      { to: "/admin/testemunho", label: "Testemunho Público", icon: "pin" },
    ],
  },
  {
    label: "Organizar",
    items: [{ to: "/admin/eventos", label: "Eventos", icon: "event" }],
  },
  {
    label: "Relatórios e Ficheiros",
    items: [
      { to: "/admin/relatorios", label: "Relatórios de Serviço", icon: "report" },
      { to: "/admin/ausencias", label: "Períodos de Ausência", icon: "away" },
      { to: "/admin/publicacoes", label: "Publicações", icon: "literature" },
      { to: "/admin/documentos", label: "Documentos", icon: "doc" },
      { to: "/admin/discursos", label: "Discursos", icon: "speaker" },
    ],
  },
  {
    label: "Comunicar",
    items: [
      { to: "/admin/anuncios", label: "Anúncios", icon: "board" },
      { to: "/admin/auditoria", label: "Registo de Auditoria", icon: "scroll" },
      { to: "/admin/delegacoes", label: "Delegações", icon: "user", adminOnly: true },
    ],
  },
];

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();

  const Nav = (
    <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Navegação de administração">
      {groups.map((g) => (
        <div key={g.label} className="mb-4">
          <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted">
            {g.label}
          </div>
          <ul className="space-y-0.5">
            {g.items
              .filter((it) => !it.adminOnly || user?.role === "admin")
              .map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={it.to === "/admin"}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                        isActive
                          ? "bg-primary-soft text-primary"
                          : "text-muted hover:bg-surface-2 hover:text-ink"
                      }`
                    }
                  >
                    <Icon name={it.icon} className="h-[18px] w-[18px]" />
                    {it.label}
                  </NavLink>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  const sidebar = (
    <div className="flex h-full w-64 flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-[rgb(var(--c-primary-ink))]">
          <Icon name="building" className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <div className="font-display text-sm font-bold text-ink">JW App</div>
          <div className="text-[11px] text-muted">Painel de Administração</div>
        </div>
      </div>

      {Nav}

      <div className="border-t border-border px-2 py-2">
        <NavLink
          to="/admin/definicoes"
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
              isActive ? "bg-primary-soft text-primary" : "text-muted hover:bg-surface-2 hover:text-ink"
            }`
          }
        >
          <Icon name="settings" className="h-[18px] w-[18px]" /> Definições
        </NavLink>
        <div className="mt-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-[rgb(var(--c-primary-ink))] text-xs font-bold">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-ink">{user?.name}</div>
            <div className="truncate text-[11px] text-muted">{user?.email}</div>
          </div>
          <button
            onClick={async () => {
              await signOut();
              navigate("/login");
            }}
            aria-label="Terminar sessão"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-danger"
          >
            <Icon name="logout" className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-bg">
      {/* Sidebar fixa (desktop) */}
      <div className="fixed inset-y-0 left-0 z-30 hidden lg:block">{sidebar}</div>

      {/* Drawer (mobile) */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 animate-fade-up">{sidebar}</div>
        </div>
      )}

      {/* Top bar (mobile) */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-border bg-surface/90 px-4 py-3 backdrop-blur lg:hidden">
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
          className="grid h-10 w-10 place-items-center rounded-xl border border-border text-ink"
        >
          <Icon name="menu" className="h-5 w-5" />
        </button>
        <span className="font-display font-bold text-ink">JW App · Admin</span>
      </header>

      <div className="lg:pl-64">
        <main className="w-full px-4 py-6 md:px-6" key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
